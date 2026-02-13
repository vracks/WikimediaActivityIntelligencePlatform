import { Module } from '@nestjs/common';
import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';
import { IgniteProvider } from '../../providers/ignite.provider';
import { ElasticsearchProvider } from '../../providers/elasticsearch.provider';

@Module({
  controllers: [MetricsController],
  providers: [MetricsService, IgniteProvider, ElasticsearchProvider],
  exports: [MetricsService],
})
export class MetricsModule {}
