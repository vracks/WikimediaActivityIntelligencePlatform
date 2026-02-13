import { Controller, Get } from '@nestjs/common';
import { GeoService } from './geo.service';

@Controller('geo')
export class GeoController {
  constructor(private readonly geoService: GeoService) {}

  @Get('heatmap')
  async getHeatmap() {
    return this.geoService.getHeatmapData();
  }
}
