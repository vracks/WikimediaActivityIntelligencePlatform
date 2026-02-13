import { Client } from '@elastic/elasticsearch';
import { config } from '../config.js';

const INDEX_SETTINGS = {
  'wai-edits': {
    mappings: {
      properties: {
        timestamp: { type: 'date' as const },
        title: { type: 'text' as const },
        wiki: { type: 'keyword' as const },
        wikiProject: { type: 'keyword' as const },
        wikiLanguage: { type: 'keyword' as const },
        user: { type: 'keyword' as const },
        editorType: { type: 'keyword' as const },
        byteDiff: { type: 'integer' as const },
        country: { type: 'keyword' as const },
        location: { type: 'geo_point' as const },
      },
    },
  },
  'wai-metrics': {
    mappings: {
      properties: {
        timestamp: { type: 'date' as const },
        window: { type: 'keyword' as const },
        totalEdits: { type: 'integer' as const },
        totalRate: { type: 'float' as const },
        byCountry: { type: 'object' as const },
        byLanguage: { type: 'object' as const },
        editorTypes: { type: 'object' as const },
      },
    },
  },
  'wai-trending': {
    mappings: {
      properties: {
        timestamp: { type: 'date' as const },
        title: { type: 'text' as const },
        wiki: { type: 'keyword' as const },
        score: { type: 'float' as const },
        edits1m: { type: 'integer' as const },
        edits5m: { type: 'integer' as const },
      },
    },
  },
};

export class ElasticsearchWriter {
  private client: Client;
  private bulkBuffer: Array<{ index: string; doc: Record<string, unknown> }> = [];
  private flushTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.client = new Client({ node: config.elasticsearch.node });
  }

  async connect(): Promise<void> {
    try {
      await this.client.ping();
      console.log('[Elasticsearch] Connected');
      await this.ensureIndices();
      this.startFlushInterval();
    } catch (err) {
      console.error('[Elasticsearch] Connection failed:', err);
      throw err;
    }
  }

  async disconnect(): Promise<void> {
    if (this.flushTimer) clearInterval(this.flushTimer);
    await this.flush();
    await this.client.close();
    console.log('[Elasticsearch] Disconnected');
  }

  addDocument(index: string, doc: Record<string, unknown>): void {
    this.bulkBuffer.push({ index, doc });
  }

  async flush(): Promise<void> {
    if (this.bulkBuffer.length === 0) return;

    const operations = this.bulkBuffer.flatMap(({ index, doc }) => [
      { index: { _index: index } },
      doc,
    ]);
    this.bulkBuffer = [];

    try {
      const result = await this.client.bulk({ operations, refresh: false });
      if (result.errors) {
        const errors = result.items.filter((item: any) => item.index?.error);
        console.error(`[Elasticsearch] Bulk write had ${errors.length} errors`);
      }
    } catch (err) {
      console.error('[Elasticsearch] Bulk write error:', err);
    }
  }

  getClient(): Client {
    return this.client;
  }

  private startFlushInterval(): void {
    this.flushTimer = setInterval(() => {
      void this.flush();
    }, 10_000);
  }

  private async ensureIndices(): Promise<void> {
    for (const [indexName, settings] of Object.entries(INDEX_SETTINGS)) {
      try {
        const exists = await this.client.indices.exists({ index: indexName });
        if (!exists) {
          await this.client.indices.create({ index: indexName, body: settings });
          console.log(`[Elasticsearch] Created index: ${indexName}`);
        }
      } catch (err) {
        console.error(`[Elasticsearch] Error creating index ${indexName}:`, err);
      }
    }
  }
}
