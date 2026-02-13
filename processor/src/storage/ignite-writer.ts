// @ts-expect-error no type declarations for apache-ignite-client
import IgniteClient from 'apache-ignite-client';
import { CacheProvider } from './cache-provider.js';
import { config } from '../config.js';

const { IgniteClientConfiguration } = IgniteClient;

export class IgniteWriter implements CacheProvider {
  private client: any = null;
  private caches = new Map<string, any>();

  async connect(): Promise<void> {
    try {
      this.client = new IgniteClient();
      const igniteConfig = new IgniteClientConfiguration(config.ignite.endpoint);
      await this.client.connect(igniteConfig);
      console.log('[Ignite] Connected to Apache Ignite');
    } catch (err) {
      console.error('[Ignite] Connection failed:', err);
      throw err;
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      this.client.disconnect();
      console.log('[Ignite] Disconnected');
    }
  }

  async put(cacheName: string, key: string, value: string): Promise<void> {
    try {
      const cache = await this.getCache(cacheName);
      await cache.put(key, value);
    } catch (err) {
      console.error(`[Ignite] Put error (${cacheName}/${key}):`, err);
    }
  }

  async get(cacheName: string, key: string): Promise<string | null> {
    try {
      const cache = await this.getCache(cacheName);
      return await cache.get(key);
    } catch {
      return null;
    }
  }

  async getAll(cacheName: string): Promise<Map<string, string>> {
    return new Map();
  }

  private async getCache(cacheName: string): Promise<any> {
    if (!this.client) throw new Error('Ignite not connected');
    if (!this.caches.has(cacheName)) {
      const cache = await this.client.getOrCreateCache(cacheName);
      this.caches.set(cacheName, cache);
    }
    return this.caches.get(cacheName);
  }
}
