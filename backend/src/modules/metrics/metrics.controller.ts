import { Controller, Get, Query } from '@nestjs/common';
import { MetricsService } from './metrics.service';
import { WindowSize } from '@wai/shared';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get('edit-rate')
  async getEditRate(@Query('window') window?: string) {
    const ws = (window as WindowSize) || WindowSize.OneMinute;
    return this.metricsService.getEditRate(ws);
  }

  @Get('editor-types')
  async getEditorTypes(@Query('window') window?: string) {
    const ws = (window as WindowSize) || WindowSize.OneMinute;
    return this.metricsService.getEditorTypes(ws);
  }

  @Get('history')
  async getHistory(@Query('from') from?: string, @Query('to') to?: string) {
    return this.metricsService.getHistoricalMetrics(
      from || 'now-1h',
      to || 'now',
    );
  }
}
