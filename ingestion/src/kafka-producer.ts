import { Kafka, Producer, CompressionTypes, Message } from 'kafkajs';
import { KAFKA_TOPICS } from '@wai/shared';
import { config } from './config.js';

export class KafkaProducerService {
  private kafka: Kafka;
  private producer: Producer;
  private editBuffer: Message[] = [];
  private allBuffer: Message[] = [];
  private flushTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.kafka = new Kafka({
      clientId: config.kafka.clientId,
      brokers: config.kafka.brokers,
      retry: { initialRetryTime: 1000, retries: 10 },
    });
    this.producer = this.kafka.producer({
      allowAutoTopicCreation: true,
    });
  }

  async connect(): Promise<void> {
    await this.producer.connect();
    console.log('[KafkaProducer] Connected to Kafka');
    this.startFlushInterval();
  }

  async disconnect(): Promise<void> {
    if (this.flushTimer) clearInterval(this.flushTimer);
    await this.flush();
    await this.producer.disconnect();
    console.log('[KafkaProducer] Disconnected from Kafka');
  }

  sendEdit(key: string, value: string): void {
    this.editBuffer.push({ key, value });
    this.allBuffer.push({ key, value });
    if (this.editBuffer.length >= config.producer.batchSize) {
      void this.flush();
    }
  }

  sendAll(key: string, value: string): void {
    this.allBuffer.push({ key, value });
    if (this.allBuffer.length >= config.producer.batchSize) {
      void this.flush();
    }
  }

  private startFlushInterval(): void {
    this.flushTimer = setInterval(() => {
      void this.flush();
    }, config.producer.lingerMs);
  }

  private async flush(): Promise<void> {
    const topicMessages = [];

    if (this.editBuffer.length > 0) {
      topicMessages.push({
        topic: KAFKA_TOPICS.RAW_EDITS,
        messages: [...this.editBuffer],
      });
      this.editBuffer = [];
    }

    if (this.allBuffer.length > 0) {
      topicMessages.push({
        topic: KAFKA_TOPICS.RAW_ALL,
        messages: [...this.allBuffer],
      });
      this.allBuffer = [];
    }

    if (topicMessages.length === 0) return;

    try {
      await this.producer.sendBatch({
        topicMessages,
        compression: CompressionTypes.GZIP,
      });
    } catch (err) {
      console.error('[KafkaProducer] Send error:', err);
    }
  }
}
