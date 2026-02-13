import {
  EnrichedEditEvent,
  WindowSize,
  WINDOW_SIZE_MS,
  EditRateMetrics,
  EditRateEntry,
  EditorTypeMetrics,
} from '@wai/shared';
import { KeyedSlidingWindows } from '../windows/sliding-window.js';
import { CacheProvider } from '../storage/cache-provider.js';
import { ElasticsearchWriter } from '../storage/elasticsearch-writer.js';

export class EditAggregatorConsumer {
  private countryWindows: Record<WindowSize, KeyedSlidingWindows> = {
    [WindowSize.OneMinute]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.OneMinute]),
    [WindowSize.FiveMinutes]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.FiveMinutes]),
    [WindowSize.FifteenMinutes]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.FifteenMinutes]),
  };

  private languageWindows: Record<WindowSize, KeyedSlidingWindows> = {
    [WindowSize.OneMinute]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.OneMinute]),
    [WindowSize.FiveMinutes]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.FiveMinutes]),
    [WindowSize.FifteenMinutes]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.FifteenMinutes]),
  };

  private projectWindows: Record<WindowSize, KeyedSlidingWindows> = {
    [WindowSize.OneMinute]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.OneMinute]),
    [WindowSize.FiveMinutes]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.FiveMinutes]),
    [WindowSize.FifteenMinutes]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.FifteenMinutes]),
  };

  private editorTypeWindows: Record<WindowSize, KeyedSlidingWindows> = {
    [WindowSize.OneMinute]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.OneMinute]),
    [WindowSize.FiveMinutes]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.FiveMinutes]),
    [WindowSize.FifteenMinutes]: new KeyedSlidingWindows(WINDOW_SIZE_MS[WindowSize.FifteenMinutes]),
  };

  private igniteTimer: NodeJS.Timeout | null = null;
  private esTimer: NodeJS.Timeout | null = null;

  constructor(
    private cache: CacheProvider,
    private esWriter: ElasticsearchWriter,
  ) {}

  start(): void {
    this.igniteTimer = setInterval(() => void this.flushToIgnite(), 5_000);
    this.esTimer = setInterval(() => void this.flushToElasticsearch(), 60_000);
    console.log('[EditAggregator] Started');
  }

  stop(): void {
    if (this.igniteTimer) clearInterval(this.igniteTimer);
    if (this.esTimer) clearInterval(this.esTimer);
  }

  processEvent(event: EnrichedEditEvent, country: string): void {
    const ts = event.timestamp;

    for (const ws of Object.values(WindowSize)) {
      this.countryWindows[ws].add(country, undefined as any, ts);
      this.languageWindows[ws].add(event.wikiLanguage, undefined as any, ts);
      this.projectWindows[ws].add(event.wikiProject, undefined as any, ts);
      this.editorTypeWindows[ws].add(event.editorType, undefined as any, ts);
    }
  }

  getMetrics(window: WindowSize): EditRateMetrics {
    const now = Date.now();
    const countryRates = this.countryWindows[window].allRates(now);
    const languageRates = this.languageWindows[window].allRates(now);
    const projectRates = this.projectWindows[window].allRates(now);

    const toEntries = (rates: Map<string, { count: number; rate: number }>): EditRateEntry[] =>
      Array.from(rates.entries())
        .map(([key, { count, rate }]) => ({ key, count, rate }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 30);

    let totalEdits = 0;
    let totalRate = 0;
    for (const { count, rate } of countryRates.values()) {
      totalEdits += count;
      totalRate += rate;
    }

    return {
      window,
      timestamp: now,
      totalEdits,
      totalRate,
      byCountry: toEntries(countryRates),
      byLanguage: toEntries(languageRates),
      byProject: toEntries(projectRates),
    };
  }

  getEditorTypes(window: WindowSize): EditorTypeMetrics {
    const now = Date.now();
    const rates = this.editorTypeWindows[window].allRates(now);

    return {
      timestamp: now,
      window,
      anonymous: rates.get('anonymous')?.count ?? 0,
      registered: rates.get('registered')?.count ?? 0,
      bot: rates.get('bot')?.count ?? 0,
      total: Array.from(rates.values()).reduce((sum, { count }) => sum + count, 0),
    };
  }

  private async flushToIgnite(): Promise<void> {
    try {
      for (const ws of Object.values(WindowSize)) {
        const metrics = this.getMetrics(ws);
        const editorTypes = this.getEditorTypes(ws);
        await this.cache.put('metrics', `editrate:${ws}`, JSON.stringify(metrics));
        await this.cache.put('metrics', `editortype:${ws}`, JSON.stringify(editorTypes));
      }
    } catch (err) {
      console.error('[EditAggregator] Ignite flush error:', err);
    }
  }

  private async flushToElasticsearch(): Promise<void> {
    try {
      for (const ws of Object.values(WindowSize)) {
        const metrics = this.getMetrics(ws);
        const editorTypes = this.getEditorTypes(ws);
        this.esWriter.addDocument('wai-metrics', {
          ...metrics,
          editorTypes,
        });
      }
    } catch (err) {
      console.error('[EditAggregator] ES flush error:', err);
    }
  }
}
