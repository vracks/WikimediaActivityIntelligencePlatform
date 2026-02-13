import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { RealtimeGateway } from './realtime.gateway';
import { IgniteProvider } from '../../providers/ignite.provider';
import { WindowSize } from '@wai/shared';

@Injectable()
export class RealtimeScheduler {
  constructor(
    private readonly gateway: RealtimeGateway,
    private readonly ignite: IgniteProvider,
  ) {}

  @Interval(5000)
  async pushMetrics() {
    if (this.gateway.getConnectedClients() === 0) return;

    try {
      const editRateRaw = await this.ignite.get('metrics', `editrate:${WindowSize.OneMinute}`);
      const editorTypeRaw = await this.ignite.get('metrics', `editortype:${WindowSize.OneMinute}`);

      const data: any = { timestamp: Date.now() };
      if (editRateRaw) data.editRate = JSON.parse(editRateRaw);
      if (editorTypeRaw) data.editorTypes = JSON.parse(editorTypeRaw);

      this.gateway.emitMetrics(data);
    } catch (err) {
      console.error('[Scheduler] Metrics push error:', err);
    }
  }

  @Interval(10000)
  async pushTrending() {
    if (this.gateway.getConnectedClients() === 0) return;

    try {
      const raw = await this.ignite.get('trending', 'articles');
      if (raw) {
        this.gateway.emitTrending({
          timestamp: Date.now(),
          articles: JSON.parse(raw),
        });
      }
    } catch (err) {
      console.error('[Scheduler] Trending push error:', err);
    }
  }

  @Interval(5000)
  async pushGeo() {
    if (this.gateway.getConnectedClients() === 0) return;

    try {
      const raw = await this.ignite.get('geo', 'heatmap');
      if (raw) {
        this.gateway.emitGeo({
          timestamp: Date.now(),
          points: JSON.parse(raw),
        });
      }
    } catch (err) {
      console.error('[Scheduler] Geo push error:', err);
    }
  }

  @Interval(5000)
  async pushBursts() {
    if (this.gateway.getConnectedClients() === 0) return;

    try {
      const raw = await this.ignite.get('bursts', 'active');
      if (raw) {
        const alerts = JSON.parse(raw);
        if (alerts.length > 0) {
          this.gateway.emitBurst({
            timestamp: Date.now(),
            alerts,
          });
        }
      }
    } catch (err) {
      console.error('[Scheduler] Bursts push error:', err);
    }
  }
}
