import { Kafka, EachMessagePayload } from 'kafkajs';
import {
  KAFKA_TOPICS,
  KAFKA_CONSUMER_GROUPS,
  EnrichedEditEvent,
} from '@wai/shared';
import { config } from './config.js';
import { IgniteWriter } from './storage/ignite-writer.js';
import { ElasticsearchWriter } from './storage/elasticsearch-writer.js';
import { EditAggregatorConsumer } from './consumers/edit-aggregator.consumer.js';
import { TrendingConsumer } from './consumers/trending.consumer.js';
import { BurstDetectorConsumer } from './consumers/burst-detector.consumer.js';
import { GeoResolverConsumer } from './consumers/geo-resolver.consumer.js';

async function main(): Promise<void> {
  console.log('[Processor] Starting Wikimedia Activity Intelligence processor...');

  // Initialize storage
  const igniteWriter = new IgniteWriter();
  const esWriter = new ElasticsearchWriter();

  // Retry connections
  for (let attempt = 1; attempt <= 30; attempt++) {
    try {
      await igniteWriter.connect();
      break;
    } catch {
      console.log(`[Processor] Ignite connect attempt ${attempt}/30, retrying in 5s...`);
      await new Promise(r => setTimeout(r, 5000));
    }
  }

  for (let attempt = 1; attempt <= 30; attempt++) {
    try {
      await esWriter.connect();
      break;
    } catch {
      console.log(`[Processor] ES connect attempt ${attempt}/30, retrying in 5s...`);
      await new Promise(r => setTimeout(r, 5000));
    }
  }

  // Initialize consumers
  const editAggregator = new EditAggregatorConsumer(igniteWriter, esWriter);
  const trending = new TrendingConsumer(igniteWriter, esWriter);
  const burstDetector = new BurstDetectorConsumer(igniteWriter);
  const geoResolver = new GeoResolverConsumer(igniteWriter, esWriter);

  await geoResolver.init();

  editAggregator.start();
  trending.start();
  burstDetector.start();
  geoResolver.start();

  // Set up Kafka consumer
  const kafka = new Kafka({
    clientId: config.kafka.clientId,
    brokers: config.kafka.brokers,
    retry: { initialRetryTime: 1000, retries: 10 },
  });

  const consumer = kafka.consumer({
    groupId: KAFKA_CONSUMER_GROUPS.EDIT_AGGREGATOR,
  });

  let connected = false;
  for (let attempt = 1; attempt <= 30; attempt++) {
    try {
      await consumer.connect();
      connected = true;
      break;
    } catch {
      console.log(`[Processor] Kafka connect attempt ${attempt}/30, retrying in 5s...`);
      await new Promise(r => setTimeout(r, 5000));
    }
  }

  if (!connected) {
    console.error('[Processor] Failed to connect to Kafka');
    process.exit(1);
  }

  await consumer.subscribe({ topic: KAFKA_TOPICS.RAW_EDITS, fromBeginning: false });
  console.log('[Processor] Subscribed to', KAFKA_TOPICS.RAW_EDITS);

  let processedCount = 0;
  let lastLogTime = Date.now();

  await consumer.run({
    eachMessage: async ({ message }: EachMessagePayload) => {
      if (!message.value) return;

      try {
        const event: EnrichedEditEvent = JSON.parse(message.value.toString());

        // Geo-resolve first to get country
        const geo = geoResolver.processEvent(event);
        const country = geo?.country ?? 'Unknown';

        // Feed to all consumers
        editAggregator.processEvent(event, country);
        trending.processEvent(event);
        burstDetector.processEvent(event);

        processedCount++;
        const now = Date.now();
        if (now - lastLogTime >= 10_000) {
          const rate = (processedCount / ((now - lastLogTime) / 1000)).toFixed(1);
          console.log(`[Processor] ${rate} events/sec processed`);
          processedCount = 0;
          lastLogTime = now;
        }
      } catch (err) {
        console.error('[Processor] Event processing error:', err);
      }
    },
  });

  const shutdown = async () => {
    console.log('[Processor] Shutting down...');
    editAggregator.stop();
    trending.stop();
    burstDetector.stop();
    geoResolver.stop();
    await consumer.disconnect();
    await igniteWriter.disconnect();
    await esWriter.disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[Processor] Fatal error:', err);
  process.exit(1);
});
