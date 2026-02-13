import {
  EnrichedEditEvent,
  BurstAlert,
  buildArticleUrl,
} from '@wai/shared';
import { SlidingWindow } from '../windows/sliding-window.js';
import { CacheProvider } from '../storage/cache-provider.js';
import crypto from 'node:crypto';

interface ArticleBurstState {
  title: string;
  wiki: string;
  wikiLanguage: string;
  serverUrl: string;
  window2m: SlidingWindow<string>;
  window5m: SlidingWindow<string>;
  editors: Set<string>;
  lastEditTimestamp: number;
}

const TWO_MINUTES = 120_000;
const FIVE_MINUTES = 300_000;
const COOLDOWN_MS = 300_000; // 5-minute cooldown

export class BurstDetectorConsumer {
  private articles = new Map<string, ArticleBurstState>();
  private activeAlerts = new Map<string, BurstAlert>();
  private cooldowns = new Map<string, number>(); // articleKey → cooldown expiry
  private flushTimer: NodeJS.Timeout | null = null;

  constructor(private cache: CacheProvider) {}

  start(): void {
    this.flushTimer = setInterval(() => void this.flushToIgnite(), 5_000);
    setInterval(() => this.cleanup(), 60_000);
    console.log('[BurstDetector] Started');
  }

  stop(): void {
    if (this.flushTimer) clearInterval(this.flushTimer);
  }

  processEvent(event: EnrichedEditEvent): void {
    if (event.namespace !== 0) return;

    const articleKey = `${event.wiki}:${event.title}`;
    let state = this.articles.get(articleKey);

    if (!state) {
      state = {
        title: event.title,
        wiki: event.wiki,
        wikiLanguage: event.wikiLanguage,
        serverUrl: event.serverUrl,
        window2m: new SlidingWindow(TWO_MINUTES),
        window5m: new SlidingWindow(FIVE_MINUTES),
        editors: new Set(),
        lastEditTimestamp: 0,
      };
      this.articles.set(articleKey, state);
    }

    const ts = event.timestamp;
    state.window2m.add(event.user, ts);
    state.window5m.add(event.user, ts);
    state.editors.add(event.user);
    state.lastEditTimestamp = ts;

    this.checkBurst(articleKey, state);
  }

  getActiveAlerts(): BurstAlert[] {
    return Array.from(this.activeAlerts.values());
  }

  private checkBurst(articleKey: string, state: ArticleBurstState): void {
    // Check cooldown
    const cooldownExpiry = this.cooldowns.get(articleKey);
    if (cooldownExpiry && Date.now() < cooldownExpiry) return;

    const now = Date.now();
    const currentRate = state.window2m.rate(now); // edits/min in 2-min window
    const baselineRate = state.window5m.rate(now); // edits/min in 5-min window

    // Burst condition: currentRate >= 3 * baseline AND currentRate >= 5 edits/min
    if (currentRate >= 3 * Math.max(baselineRate, 0.1) && currentRate >= 5) {
      const alert: BurstAlert = {
        id: crypto.randomUUID(),
        title: state.title,
        wiki: state.wiki,
        wikiLanguage: state.wikiLanguage,
        currentRate,
        baselineRate,
        multiplier: currentRate / Math.max(baselineRate, 0.1),
        startedAt: now,
        lastEditAt: state.lastEditTimestamp,
        editCount: state.window2m.count(now),
        topEditors: Array.from(state.editors).slice(-5),
        url: buildArticleUrl(state.serverUrl, state.title),
      };

      this.activeAlerts.set(articleKey, alert);
      this.cooldowns.set(articleKey, now + COOLDOWN_MS);
      console.log(`[BurstDetector] BURST: "${state.title}" (${currentRate.toFixed(1)}/min, ${alert.multiplier.toFixed(1)}x baseline)`);
    }
  }

  private async flushToIgnite(): Promise<void> {
    try {
      const alerts = this.getActiveAlerts();
      await this.cache.put('bursts', 'active', JSON.stringify(alerts));

      // Remove stale alerts (older than 5 minutes)
      const now = Date.now();
      for (const [key, alert] of this.activeAlerts) {
        if (now - alert.startedAt > FIVE_MINUTES) {
          this.activeAlerts.delete(key);
        }
      }
    } catch (err) {
      console.error('[BurstDetector] Ignite flush error:', err);
    }
  }

  private cleanup(): void {
    const now = Date.now();
    const cutoff = now - FIVE_MINUTES * 3;
    for (const [key, state] of this.articles) {
      if (state.lastEditTimestamp < cutoff) {
        this.articles.delete(key);
      }
    }
    for (const [key, expiry] of this.cooldowns) {
      if (now > expiry) {
        this.cooldowns.delete(key);
      }
    }
  }
}
