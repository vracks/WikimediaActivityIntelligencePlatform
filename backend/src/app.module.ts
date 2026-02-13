import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { IgniteProvider } from './providers/ignite.provider';
import { ElasticsearchProvider } from './providers/elasticsearch.provider';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { TrendingModule } from './modules/trending/trending.module';
import { GeoModule } from './modules/geo/geo.module';
import { BurstsModule } from './modules/bursts/bursts.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    RealtimeModule,
    MetricsModule,
    TrendingModule,
    GeoModule,
    BurstsModule,
    HealthModule,
  ],
  providers: [IgniteProvider, ElasticsearchProvider],
  exports: [IgniteProvider, ElasticsearchProvider],
})
export class AppModule {}
