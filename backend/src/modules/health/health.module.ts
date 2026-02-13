import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { IgniteProvider } from '../../providers/ignite.provider';
import { ElasticsearchProvider } from '../../providers/elasticsearch.provider';

@Module({
  controllers: [HealthController],
  providers: [IgniteProvider, ElasticsearchProvider],
})
export class HealthModule {}
