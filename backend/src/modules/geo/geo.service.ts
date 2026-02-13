import { Injectable } from '@nestjs/common';
import { IgniteProvider } from '../../providers/ignite.provider';
import { GeoEdit } from '@wai/shared';

@Injectable()
export class GeoService {
  constructor(private readonly ignite: IgniteProvider) {}

  async getHeatmapData(): Promise<GeoEdit[]> {
    const raw = await this.ignite.get('geo', 'heatmap');
    if (!raw) return [];
    return JSON.parse(raw) as GeoEdit[];
  }
}
