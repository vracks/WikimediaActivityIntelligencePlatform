import { Reader } from '@maxmind/geoip2-node';
import { GeoPoint } from '@wai/shared';
import { config } from '../config.js';
import fs from 'node:fs';

export interface GeoResult {
  country: string;
  countryCode: string;
  city?: string;
  location: GeoPoint;
}

export class GeoIPResolver {
  private reader: Reader | null = null;

  async init(): Promise<void> {
    try {
      if (fs.existsSync(config.geoip.dbPath)) {
        this.reader = await Reader.open(config.geoip.dbPath) as Reader;
        console.log('[GeoIP] MaxMind database loaded');
      } else {
        console.warn(`[GeoIP] Database not found at ${config.geoip.dbPath}. GeoIP resolution disabled.`);
      }
    } catch (err) {
      console.warn('[GeoIP] Failed to load MaxMind database:', err);
    }
  }

  resolve(ip: string): GeoResult | null {
    if (!this.reader) return null;

    try {
      const result = (this.reader as any).city(ip);
      if (!result?.location?.latitude || !result?.location?.longitude) return null;

      return {
        country: result.country?.names?.en || 'Unknown',
        countryCode: result.country?.isoCode || 'XX',
        city: result.city?.names?.en,
        location: {
          lat: result.location.latitude,
          lng: result.location.longitude,
        },
      };
    } catch {
      return null;
    }
  }
}
