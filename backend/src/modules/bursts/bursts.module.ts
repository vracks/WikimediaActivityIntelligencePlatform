import { Module } from '@nestjs/common';
import { BurstsController } from './bursts.controller';
import { BurstsService } from './bursts.service';
import { IgniteProvider } from '../../providers/ignite.provider';

@Module({
  controllers: [BurstsController],
  providers: [BurstsService, IgniteProvider],
  exports: [BurstsService],
})
export class BurstsModule {}
