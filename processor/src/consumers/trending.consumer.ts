import {
  EnrichedEditEvent,
  TrendingArticle,
  WINDOW_SIZE_MS,
  WindowSize,
  buildArticleUrl,
} from '@wai/shared';
import { SlidingWindow } from '../windows/sliding-window.js';
import { CacheProvider } from '../storage/cache-provider.js';
import { ElasticsearchWriter } from '../storage/elasticsearch-writer.js';

interface ArticleState {
  title: string;
  wiki: string;
  wikiLanguage: string;
  serverUrl: string;
  window1m: SlidingWindow<string>;
  window5m: SlidingWindow<string>;
  editors: Set<string>;
  lastEditTimestamp: number;
}

export class TrendingConsumer {
  private articles = new Map<string, ArticleState>();
  private flushTimer: NodeJS.Timeout | null = null;
  private esTimer: NodeJS.Timeout | null = null;

  constructor(
    private cache: CacheProvider,
    private esWriter: ElasticsearchWriter,
  ) {}

  start(): void {
    this.flushTimer = setInterval(() => void this.flushToIgnite(), 10_000);
    this.esTimer = setInterval(() => void this.flushToElasticsearch(), 60_000);
    // Cleanup old articles periodically
    setInterval(() => this.cleanup(), 60_000);
    console.log('[Trending] Started');
  }

  stop(): void {
    if (this.flushTimer) clearInterval(this.flushTimer);
    if (this.esTimer) clearInterval(this.esTimer);
  }

  processEvent(event: EnrichedEditEvent): void {
    // Only track article namespace (0)
    if (event.namespace !== 0) return;

    const articleKey = `${event.wiki}:${event.title}`;
    let state = this.articles.get(articleKey);

    if (!state) {
      state = {
        title: event.title,
        wiki: event.wiki,
        wikiLanguage: event.wikiLanguage,
        serverUrl: event.serverUrl,
        window1m: new SlidingWindow(WINDOW_SIZE_MS[WindowSize.OneMinute]),
        window5m: new SlidingWindow(WINDOW_SIZE_MS[WindowSize.FiveMinutes]),
        editors: new Set(),
        lastEditTimestamp: 0,
      };
      this.articles.set(articleKey, state);
    }

    const ts = event.timestamp;
    state.window1m.add(event.user, ts);
    state.window5m.add(event.user, ts);
    state.editors.add(event.user);
    state.lastEditTimestamp = ts;
  }

  getTopTrending(limit = 50): TrendingArticle[] {
    const now = Date.now();
    const results: TrendingArticle[] = [];

    for (const state of this.articles.values()) {
      const edits1m = state.window1m.count(now);
      const edits5m = state.window5m.count(now);

      if (edits1m === 0) continue;

      // score = (edits_1m * 12) / max(edits_5m, 1)
      const score = (edits1m * 12) / Math.max(edits5m, 1);

      results.push({
        title: state.title,
        wiki: state.wiki,
        wikiLanguage: state.wikiLanguage,
        edits1m,
        edits5m,
        score,
        topEditors: Array.from(state.editors).slice(-5),
        lastEditTimestamp: state.lastEditTimestamp,
        url: buildArticleUrl(state.serverUrl, state.title),
      });
    }

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  private async flushToIgnite(): Promise<void> {
    try {
      const trending = this.getTopTrending();
      await this.cache.put('trending', 'articles', JSON.stringify(trending));
    } catch (err) {
      console.error('[Trending] Ignite flush error:', err);
    }
  }

  private async flushToElasticsearch(): Promise<void> {
    try {
      const trending = this.getTopTrending(20);
      this.esWriter.addDocument('wai-trending', {
        timestamp: Date.now(),
        articles: trending,
      });
    } catch (err) {
      console.error('[Trending] ES flush error:', err);
    }
  }

  private cleanup(): void {
    const now = Date.now();
    const cutoff = now - WINDOW_SIZE_MS[WindowSize.FifteenMinutes];
    for (const [key, state] of this.articles) {
      if (state.lastEditTimestamp < cutoff) {
        this.articles.delete(key);
      }
    }
  }
}
