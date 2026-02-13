import { Module } from '@nestjs/common';
import { TrendingController } from './trending.controller';
import { TrendingService } from './trending.service';
import { IgniteProvider } from '../../providers/ignite.provider';

@Module({
  controllers: [TrendingController],
  providers: [TrendingService, IgniteProvider],
  exports: [TrendingService],
})
export class TrendingModule {}
