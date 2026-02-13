import { Module } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';
import { RealtimeScheduler } from './realtime.scheduler';
import { IgniteProvider } from '../../providers/ignite.provider';

@Module({
  providers: [RealtimeGateway, RealtimeScheduler, IgniteProvider],
  exports: [RealtimeGateway],
})
export class RealtimeModule {}
