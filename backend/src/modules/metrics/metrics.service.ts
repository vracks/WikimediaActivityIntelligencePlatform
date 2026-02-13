import { Injectable } from '@nestjs/common';
import { IgniteProvider } from '../../providers/ignite.provider';
import { ElasticsearchProvider } from '../../providers/elasticsearch.provider';
import { EditRateMetrics, EditorTypeMetrics, WindowSize } from '@wai/shared';

@Injectable()
export class MetricsService {
  constructor(
    private readonly ignite: IgniteProvider,
    private readonly es: ElasticsearchProvider,
  ) {}

  async getEditRate(window: WindowSize = WindowSize.OneMinute): Promise<EditRateMetrics | null> {
    const raw = await this.ignite.get('metrics', `editrate:${window}`);
    if (!raw) return null;
    return JSON.parse(raw) as EditRateMetrics;
  }

  async getEditorTypes(window: WindowSize = WindowSize.OneMinute): Promise<EditorTypeMetrics | null> {
    const raw = await this.ignite.get('metrics', `editortype:${window}`);
    if (!raw) return null;
    return JSON.parse(raw) as EditorTypeMetrics;
  }

  async getHistoricalMetrics(from: string, to: string) {
    if (!this.es.isConnected()) return [];
    try {
      const result = await this.es.getClient().search({
        index: 'wai-metrics',
        body: {
          query: {
            range: { timestamp: { gte: from, lte: to } },
          },
          sort: [{ timestamp: { order: 'desc' } }],
          size: 100,
        },
      });
      return result.hits.hits.map((hit: any) => hit._source);
    } catch {
      return [];
    }
  }
}
