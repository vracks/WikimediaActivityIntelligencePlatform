import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

export const config = {
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    clientId: 'wai-ingestion',
  },
  wikimedia: {
    streamUrl: process.env.WIKIMEDIA_STREAM_URL || 'https://stream.wikimedia.org/v2/stream/recentchange',
  },
  producer: {
    batchSize: 50,
    lingerMs: 500,
  },
};
