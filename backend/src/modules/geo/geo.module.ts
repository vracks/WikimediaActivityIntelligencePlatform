import { Module } from '@nestjs/common';
import { GeoController } from './geo.controller';
import { GeoService } from './geo.service';
import { IgniteProvider } from '../../providers/ignite.provider';

@Module({
  controllers: [GeoController],
  providers: [GeoService, IgniteProvider],
  exports: [GeoService],
})
export class GeoModule {}
