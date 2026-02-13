/**
 * Abstraction over cache storage (Ignite or Redis).
 * Allows swapping implementations if the Ignite thin client has issues.
 */
export interface CacheProvider {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  put(cacheName: string, key: string, value: string): Promise<void>;
  get(cacheName: string, key: string): Promise<string | null>;
  getAll(cacheName: string): Promise<Map<string, string>>;
}
