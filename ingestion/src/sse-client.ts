import EventSource from 'eventsource';
import { WikimediaRawEvent } from '@wai/shared';
import { config } from './config.js';

export type EventHandler = (event: WikimediaRawEvent) => void;

export class SSEClient {
  private eventSource: EventSource | null = null;
  private reconnectAttempts = 0;
  private maxReconnectDelay = 30_000;
  private lastEventId: string | undefined;

  constructor(private onEvent: EventHandler) {}

  connect(): void {
    const headers: Record<string, string> = {
      'User-Agent': 'WikimediaActivityIntelligence/1.0 (https://github.com/wai; wai@example.org)',
    };
    if (this.lastEventId) {
      headers['Last-Event-ID'] = this.lastEventId;
    }

    this.eventSource = new EventSource(config.wikimedia.streamUrl, { headers });

    this.eventSource.onopen = () => {
      console.log('[SSE] Connected to Wikimedia EventStreams');
      this.reconnectAttempts = 0;
    };

    this.eventSource.onmessage = (msg) => {
      try {
        if (msg.lastEventId) {
          this.lastEventId = msg.lastEventId;
        }
        const data = JSON.parse(msg.data) as WikimediaRawEvent;
        this.onEvent(data);
      } catch {
        // skip malformed messages
      }
    };

    this.eventSource.onerror = (err) => {
      console.error('[SSE] Connection error:', err);
      this.eventSource?.close();
      this.scheduleReconnect();
    };
  }

  disconnect(): void {
    this.eventSource?.close();
    this.eventSource = null;
  }

  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), this.maxReconnectDelay);
    console.log(`[SSE] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    setTimeout(() => this.connect(), delay);
  }
}
