import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

export const config = {
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    clientId: 'wai-processor',
  },
  ignite: {
    endpoint: process.env.IGNITE_ENDPOINT || 'localhost:10800',
  },
  elasticsearch: {
    node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  },
  geoip: {
    dbPath: process.env.GEOIP_DB_PATH || './docker/maxmind/GeoLite2-City.mmdb',
  },
  processing: {
    igniteFlushIntervalMs: 5_000,
    esFlushIntervalMs: 60_000,
    editSampleRate: 5, // 1 in 5 events stored individually
  },
};
