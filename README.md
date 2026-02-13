# Wikipedia Activity Intelligence Platform

A real-time analytics dashboard that ingests the live Wikimedia edit stream, enriches and aggregates events through parallel processing pipelines, and visualizes activity on an interactive dashboard featuring heatmaps, charts, trending articles, and burst alerts.

## Architecture

```
Wikimedia EventStreams (SSE)
        |
        v
  +-----------+        +------------------+
  | Ingestion | -----> |      Kafka       |
  | (enrich)  |        | (raw.edits/all)  |
  +-----------+        +--------+---------+
                                |
                +---------------+---------------+
                |               |               |
                v               v               v
        +-------+-------+ +----+----+ +--------+--------+
        | Edit Aggregator| | Trending| | Burst Detector  |
        | Geo Resolver   | |         | |                 |
        +-------+-------+ +----+----+ +--------+--------+
                |               |               |
        +-------v---------------v---------------v-------+
        |              Apache Ignite (cache)             |
        |              Elasticsearch (history)           |
        +------------------------+-----------------------+
                                 |
                          +------v------+
                          |   Backend   |
                          | (NestJS)    |
                          | REST + WS   |
                          +------+------+
                                 |
                          +------v------+
                          |  Frontend   |
                          | (Angular 19)|
                          +-------------+
```

## Tech Stack

| Layer          | Technology                                                    |
|----------------|---------------------------------------------------------------|
| Ingestion      | Node.js, EventSource (SSE), KafkaJS                          |
| Message Broker | Apache Kafka 3.7.0 (KRaft, no Zookeeper)                       |
| Processing     | Node.js, KafkaJS consumers, sliding-window aggregation       |
| Cache          | Apache Ignite 2.16 (thin client, in-memory, short-TTL)       |
| Search/History | Elasticsearch 8.13                                           |
| Geo Resolution | MaxMind GeoLite2 City + language-based centroid fallback      |
| API Server     | NestJS 10, Socket.IO (WebSocket)                             |
| Frontend       | Angular 19, ECharts 5, MapLibre GL JS, Socket.IO Client      |
| Monorepo       | pnpm workspaces                                              |
| Containers     | Docker Compose, multi-stage Node 20 + Nginx Alpine images    |

## Project Structure

```
.
├── shared/              @wai/shared   - Types, interfaces, constants, utilities
├── ingestion/           @wai/ingestion - Wikimedia SSE → Kafka producer
├── processor/           @wai/processor - Kafka consumers → Ignite/Elasticsearch
├── backend/             @wai/backend   - NestJS REST API + WebSocket gateway
├── frontend/            @wai/frontend  - Angular 19 dashboard
├── docker/
│   ├── docker-compose.yml              - Full stack (production-like)
│   ├── docker-compose.dev.yml          - Dev overrides (watch mode, source mounts)
│   ├── ignite/ignite-config.xml        - Ignite cache configuration
│   ├── maxmind/                        - GeoLite2-City.mmdb (not committed)
│   ├── ingestion/Dockerfile
│   ├── processor/Dockerfile
│   ├── backend/Dockerfile
│   └── frontend/Dockerfile + nginx.conf
├── .env.example
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── package.json                        - Root workspace scripts
```

## Packages

### shared (`@wai/shared`)

Shared TypeScript library consumed by all other packages.

- **Interfaces**: `WikimediaRawEvent`, `EnrichedEditEvent`, `EditRateMetrics`, `EditorTypeMetrics`, `GeoEdit`, `HeatmapData`, `TrendingArticle`, `BurstAlert`
- **Enums**: `EventType` (Edit, New, Log, Categorize, ExternalLink), `EditorType` (Anonymous, Registered, Bot), `WindowSize` (1m, 5m, 15m)
- **Constants**: Kafka topics/consumer groups, project type mappings, 68+ language-to-centroid mappings
- **Utilities**: `parseWiki()`, `buildArticleUrl()`, `isAnonymousUser()`

### ingestion (`@wai/ingestion`)

Connects to the Wikimedia EventStreams SSE endpoint, enriches raw events, and publishes to Kafka.

- SSE client with exponential-backoff reconnection and Last-Event-ID resume
- Classifies event type, editor type, extracts language/project, computes byte diffs
- Publishes to two Kafka topics: `wikimedia.raw.edits` (edits only) and `wikimedia.raw.all` (all events)
- Batched producer (50 messages or 500 ms linger, GZIP compression)
- Throughput logging every 10 seconds

### processor (`@wai/processor`)

Consumes enriched events from Kafka and runs four parallel processing pipelines:

| Pipeline           | Description                                                          | Flush to Ignite | Flush to ES |
|--------------------|----------------------------------------------------------------------|-----------------|-------------|
| Edit Aggregator    | Sliding-window (1m/5m/15m) rates by country, language, project, editor type | Every 5 s       | Every 60 s  |
| Trending Articles  | Per-article 1m/5m windows, scoring formula: `(edits_1m * 12) / max(edits_5m, 1)` | Every 10 s      | Every 60 s  |
| Burst Detector     | 2m/5m windows, fires when `rate >= 3x baseline AND >= 5 edits/min`, 5-min cooldown | Every 5 s       | --          |
| Geo Resolver       | IP-based (MaxMind) or language-centroid geo, 500-point heatmap buffer | Every 5 s       | 1-in-5 sample |

Storage writers:
- **IgniteWriter**: Thin client to Apache Ignite with local caches (30 s expiry for metrics/trending/bursts, 10 s for geo)
- **ElasticsearchWriter**: Bulk indexing into `wai-edits`, `wai-metrics`, `wai-trending` indices

### backend (`@wai/backend`)

NestJS API server providing REST endpoints and real-time WebSocket push.

**REST Endpoints:**

| Endpoint                               | Description                          |
|----------------------------------------|--------------------------------------|
| `GET /api/metrics/edit-rate?window=`   | Edit rate metrics (1m, 5m, 15m)      |
| `GET /api/metrics/editor-types?window=`| Editor type breakdown                |
| `GET /api/metrics/history?from=&to=`   | Historical metrics from Elasticsearch|
| `GET /api/trending`                    | Top 50 trending articles             |
| `GET /api/geo/heatmap`                 | 500 most recent geo-located edits    |
| `GET /api/bursts`                      | Active burst alerts                  |
| `GET /api/health`                      | Service health (Ignite, ES status)   |

**WebSocket Events (Socket.IO):**

| Event             | Interval | Payload              |
|-------------------|----------|----------------------|
| `metrics:update`  | 5 s      | Edit rate + editor types |
| `trending:update` | 10 s     | Top trending articles |
| `geo:update`      | 5 s      | Heatmap points       |
| `bursts:alert`    | 5 s      | Active burst alerts  |

### frontend (`@wai/frontend`)

Angular 19 single-page application with standalone components.

**Dashboard Components:**

| Component           | Visualization                                  | Data Source          |
|---------------------|-------------------------------------------------|----------------------|
| Heatmap             | MapLibre GL JS world map with heatmap layer     | `geo:update` WS      |
| Edit Rate           | Horizontal bar chart — top 10 countries (ECharts)| `metrics:update` WS  |
| Editor Breakdown    | Donut chart — anonymous/registered/bot (ECharts)| `metrics:update` WS  |
| Trending Articles   | Scrollable ranked table with score coloring     | `trending:update` WS |
| Burst Alerts        | Stacked alert cards with severity indicators    | `bursts:alert` WS    |
| Edit Timeline       | Area/line chart — edits/min over time (ECharts) | `metrics:update` WS  |
| Stat Cards          | KPI numbers (total edits, rate, etc.)           | `metrics:update` WS  |
| Live Indicator      | Animated LIVE/OFFLINE connection badge          | Socket.IO status     |

**Services:**
- `WebSocketService` — Socket.IO client with auto-reconnect, Observable-based event listening
- `MetricsApiService`, `TrendingApiService`, `GeoApiService`, `BurstsApiService` — HTTP clients for REST fallback

## Prerequisites

- **Node.js** >= 18
- **pnpm** >= 9
- **Docker** and **Docker Compose** (for infrastructure services or full-stack deployment)
- **MaxMind GeoLite2 City database** — download `GeoLite2-City.mmdb` from [MaxMind](https://dev.maxmind.com/geoip/geolite2-free-geolocation-data) and place it in `docker/maxmind/`

## Getting Started

### 1. Clone and install

```bash
git clone <repository-url>
cd WikimediaActivityIntelligencePlatform
pnpm install
```

### 2. Environment setup

```bash
cp .env.example .env
```

Edit `.env` if you need to override any defaults:

```env
KAFKA_BROKERS=localhost:9092
ELASTICSEARCH_NODE=http://localhost:9200
IGNITE_ENDPOINT=localhost:10800
GEOIP_DB_PATH=./docker/maxmind/GeoLite2-City.mmdb
WIKIMEDIA_STREAM_URL=https://stream.wikimedia.org/v2/stream/recentchange
BACKEND_PORT=3000
BACKEND_URL=http://localhost:3000
```

### 3. Place the GeoIP database

Download `GeoLite2-City.mmdb` and copy it to:

```
docker/maxmind/GeoLite2-City.mmdb
```

## Running Locally (Development)

### Start infrastructure services

```bash
docker compose -f docker/docker-compose.yml up -d kafka ignite elasticsearch
```

Wait for all three services to become healthy:

```bash
docker compose -f docker/docker-compose.yml ps
```

### Build and run application services

Build the shared package first (dependency for all other packages):

```bash
pnpm build:shared
```

Then start each service in separate terminals:

```bash
# Terminal 1 — Ingestion
pnpm dev:ingestion

# Terminal 2 — Processor
pnpm dev:processor

# Terminal 3 — Backend (NestJS, port 3000)
pnpm dev:backend

# Terminal 4 — Frontend (Angular, port 4200)
pnpm dev:frontend
```

Open the dashboard at **http://localhost:4200**. The Angular dev server proxies `/api/*` and `/socket.io/*` requests to the backend on port 3000.

### Build all packages (production)

```bash
pnpm build:all
```

This runs in dependency order: shared -> ingestion, processor, backend, frontend.

## Running with Docker (Full Stack)

### Production-like deployment

```bash
docker compose -f docker/docker-compose.yml up -d --build
```

This starts all 7 services:

| Service         | Container          | Port(s)              |
|-----------------|--------------------|----------------------|
| Kafka           | `wai-kafka`        | 9092, 9094           |
| Apache Ignite   | `wai-ignite`       | 10800, 8080 (console)|
| Elasticsearch   | `wai-elasticsearch`| 9200                 |
| Ingestion       | `wai-ingestion`    | --                   |
| Processor       | `wai-processor`    | --                   |
| Backend         | `wai-backend`      | 3000                 |
| Frontend        | `wai-frontend`     | 4200                 |

Open the dashboard at **http://localhost:4200**. The Nginx container reverse-proxies API and WebSocket requests to the backend.

### Development with Docker (watch mode)

```bash
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d --build
```

The dev override:
- Mounts local source directories into containers for live reload
- Runs services in watch mode (`tsx --watch`, `nest start --watch`, `ng serve`)
- Exposes the Node.js debug port (9229) on the backend

### Stop all services

```bash
docker compose -f docker/docker-compose.yml down
```

Add `-v` to also remove persistent volumes (Kafka data, Ignite data, Elasticsearch indices):

```bash
docker compose -f docker/docker-compose.yml down -v
```

## Health Checks

| Service       | Check                                                              |
|---------------|--------------------------------------------------------------------|
| Kafka         | `kafka-topics.sh --bootstrap-server localhost:9092 --list`         |
| Ignite        | `curl http://localhost:8080/ignite?cmd=version`                    |
| Elasticsearch | `curl http://localhost:9200/_cluster/health`                       |
| Backend       | `curl http://localhost:3000/api/health`                            |

## Data Flow

1. **Wikimedia EventStreams** pushes real-time edit events via SSE
2. **Ingestion** enriches events (classification, language/project extraction, byte diffs) and publishes to Kafka
3. **Processor** consumes from Kafka and runs four parallel pipelines:
   - **Edit Aggregator** — sliding-window rates by country, language, project, editor type
   - **Trending** — scores articles by recent edit velocity
   - **Burst Detector** — flags articles with sudden activity spikes (>= 3x baseline)
   - **Geo Resolver** — maps edits to coordinates via IP geolocation or language centroids
4. **Apache Ignite** stores hot aggregations (10-30 s TTL) for real-time serving
5. **Elasticsearch** stores sampled historical data for trend analysis
6. **Backend** reads from Ignite/ES and pushes updates to connected clients via WebSocket
7. **Frontend** renders the live dashboard with charts, maps, tables, and alerts

## Key Configuration

### Kafka Topics

| Topic                       | Content                     |
|-----------------------------|-----------------------------|
| `wikimedia.raw.edits`       | Enriched edit/new events    |
| `wikimedia.raw.all`         | All enriched event types    |

### Ignite Caches

| Cache      | TTL   | Content                     |
|------------|-------|-----------------------------|
| `metrics`  | 30 s  | Edit rate aggregations      |
| `trending` | 30 s  | Trending article scores     |
| `bursts`   | 30 s  | Active burst alerts         |
| `geo`      | 10 s  | Heatmap point buffer        |

### Elasticsearch Indices

| Index          | Content                              |
|----------------|--------------------------------------|
| `wai-edits`    | Sampled individual edit events       |
| `wai-metrics`  | Periodic metric snapshots            |
| `wai-trending` | Trending article snapshots           |
