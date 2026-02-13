import {
  EnrichedEditEvent,
  EditorType,
  GeoEdit,
  isAnonymousUser,
} from '@wai/shared';
import { GeoIPResolver, GeoResult } from '../geo/geoip-resolver.js';
import { mapLanguageToCountry } from '../geo/language-country-mapper.js';
import { CacheProvider } from '../storage/cache-provider.js';
import { ElasticsearchWriter } from '../storage/elasticsearch-writer.js';
import { config } from '../config.js';

export class GeoResolverConsumer {
  private geoIP: GeoIPResolver;
  private recentPoints: GeoEdit[] = [];
  private flushTimer: NodeJS.Timeout | null = null;
  private sampleCounter = 0;

  constructor(
    private cache: CacheProvider,
    private esWriter: ElasticsearchWriter,
  ) {
    this.geoIP = new GeoIPResolver();
  }

  async init(): Promise<void> {
    await this.geoIP.init();
  }

  start(): void {
    this.flushTimer = setInterval(() => void this.flushToIgnite(), 5_000);
    console.log('[GeoResolver] Started');
  }

  stop(): void {
    if (this.flushTimer) clearInterval(this.flushTimer);
  }

  processEvent(event: EnrichedEditEvent): GeoResult | null {
    let geo: GeoResult | null = null;

    if (event.editorType === EditorType.Anonymous && isAnonymousUser(event.user)) {
      geo = this.geoIP.resolve(event.user);
    }

    if (!geo) {
      geo = mapLanguageToCountry(event.wikiLanguage);
    }

    if (geo) {
      const geoEdit: GeoEdit = {
        id: event.id,
        timestamp: event.timestamp,
        title: event.title,
        wiki: event.wiki,
        user: event.editorType === EditorType.Anonymous ? event.user : '(registered)',
        location: geo.location,
        country: geo.country,
        city: geo.city,
        weight: 1,
      };

      this.recentPoints.push(geoEdit);

      // Keep only last 500 points for heatmap
      if (this.recentPoints.length > 500) {
        this.recentPoints = this.recentPoints.slice(-500);
      }

      // Sample 1-in-5 for ES storage
      this.sampleCounter++;
      if (this.sampleCounter % config.processing.editSampleRate === 0) {
        this.esWriter.addDocument('wai-edits', {
          timestamp: event.timestamp,
          title: event.title,
          wiki: event.wiki,
          wikiProject: event.wikiProject,
          wikiLanguage: event.wikiLanguage,
          user: event.editorType === EditorType.Anonymous ? event.user : '(registered)',
          editorType: event.editorType,
          byteDiff: event.byteDiff,
          country: geo.country,
          location: { lat: geo.location.lat, lon: geo.location.lng },
        });
      }
    }

    return geo;
  }

  getHeatmapPoints(): GeoEdit[] {
    return this.recentPoints;
  }

  private async flushToIgnite(): Promise<void> {
    try {
      await this.cache.put('geo', 'heatmap', JSON.stringify(this.recentPoints));
    } catch (err) {
      console.error('[GeoResolver] Ignite flush error:', err);
    }
  }
}
