import { Controller, Get } from '@nestjs/common';
import { IgniteProvider } from '../../providers/ignite.provider';
import { ElasticsearchProvider } from '../../providers/elasticsearch.provider';

@Controller('health')
export class HealthController {
  constructor(
    private readonly ignite: IgniteProvider,
    private readonly es: ElasticsearchProvider,
  ) {}

  @Get()
  async getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        ignite: this.ignite.isConnected() ? 'connected' : 'disconnected',
        elasticsearch: this.es.isConnected() ? 'connected' : 'disconnected',
      },
    };
  }
}
