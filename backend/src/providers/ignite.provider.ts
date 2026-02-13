import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// @ts-expect-error no type declarations for apache-ignite-client
import IgniteClient from 'apache-ignite-client';

const { IgniteClientConfiguration } = IgniteClient;

@Injectable()
export class IgniteProvider implements OnModuleInit, OnModuleDestroy {
  private client: any = null;
  private caches = new Map<string, any>();
  private connected = false;

  async onModuleInit() {
    const endpoint = process.env.IGNITE_ENDPOINT || 'localhost:10800';
    for (let attempt = 1; attempt <= 30; attempt++) {
      try {
        this.client = new IgniteClient();
        const cfg = new IgniteClientConfiguration(endpoint);
        await this.client.connect(cfg);
        this.connected = true;
        console.log('[IgniteProvider] Connected');
        return;
      } catch {
        console.log(`[IgniteProvider] Attempt ${attempt}/30 failed, retrying in 5s...`);
        await new Promise(r => setTimeout(r, 5000));
      }
    }
    console.warn('[IgniteProvider] Could not connect to Ignite, continuing without cache');
  }

  async onModuleDestroy() {
    if (this.client && this.connected) {
      this.client.disconnect();
    }
  }

  async get(cacheName: string, key: string): Promise<string | null> {
    if (!this.connected || !this.client) return null;
    try {
      const cache = await this.getCache(cacheName);
      return await cache.get(key);
    } catch {
      return null;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  private async getCache(cacheName: string): Promise<any> {
    if (!this.caches.has(cacheName)) {
      const cache = await this.client!.getOrCreateCache(cacheName);
      this.caches.set(cacheName, cache);
    }
    return this.caches.get(cacheName);
  }
}
