import { SSEClient } from './sse-client.js';
import { KafkaProducerService } from './kafka-producer.js';
import { enrichEvent, isEditOrNew } from './event-enricher.js';

let eventCount = 0;
let lastLogTime = Date.now();

async function main(): Promise<void> {
  console.log('[Ingestion] Starting Wikimedia Activity Intelligence ingestion service...');

  const kafkaProducer = new KafkaProducerService();

  // Retry Kafka connection with backoff
  let connected = false;
  for (let attempt = 1; attempt <= 30; attempt++) {
    try {
      await kafkaProducer.connect();
      connected = true;
      break;
    } catch (err) {
      console.log(`[Ingestion] Kafka connect attempt ${attempt}/30 failed, retrying in 5s...`);
      await new Promise(r => setTimeout(r, 5000));
    }
  }
  if (!connected) {
    console.error('[Ingestion] Failed to connect to Kafka after 30 attempts');
    process.exit(1);
  }

  const sseClient = new SSEClient((rawEvent) => {
    const enriched = enrichEvent(rawEvent);
    if (!enriched) return;

    const key = enriched.wiki;
    const value = JSON.stringify(enriched);

    if (isEditOrNew(enriched)) {
      kafkaProducer.sendEdit(key, value);
    } else {
      kafkaProducer.sendAll(key, value);
    }

    eventCount++;
    const now = Date.now();
    if (now - lastLogTime >= 10_000) {
      const rate = (eventCount / ((now - lastLogTime) / 1000)).toFixed(1);
      console.log(`[Ingestion] ${rate} events/sec (total: ${eventCount})`);
      eventCount = 0;
      lastLogTime = now;
    }
  });

  sseClient.connect();

  const shutdown = async () => {
    console.log('[Ingestion] Shutting down...');
    sseClient.disconnect();
    await kafkaProducer.disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[Ingestion] Fatal error:', err);
  process.exit(1);
});
