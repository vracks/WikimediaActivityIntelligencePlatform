import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';

@Injectable()
export class ElasticsearchProvider implements OnModuleInit, OnModuleDestroy {
  private client!: Client;
  private connected = false;

  async onModuleInit() {
    const node = process.env.ELASTICSEARCH_NODE || 'http://localhost:9200';
    this.client = new Client({ node });

    for (let attempt = 1; attempt <= 30; attempt++) {
      try {
        await this.client.ping();
        this.connected = true;
        console.log('[ElasticsearchProvider] Connected');
        return;
      } catch {
        console.log(`[ElasticsearchProvider] Attempt ${attempt}/30 failed, retrying in 5s...`);
        await new Promise(r => setTimeout(r, 5000));
      }
    }
    console.warn('[ElasticsearchProvider] Could not connect, continuing without ES');
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.close();
    }
  }

  getClient(): Client {
    return this.client;
  }

  isConnected(): boolean {
    return this.connected;
  }
}
