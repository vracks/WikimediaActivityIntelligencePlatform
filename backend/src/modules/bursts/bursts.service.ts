import { Injectable } from '@nestjs/common';
import { IgniteProvider } from '../../providers/ignite.provider';
import { BurstAlert } from '@wai/shared';

@Injectable()
export class BurstsService {
  constructor(private readonly ignite: IgniteProvider) {}

  async getActiveBursts(): Promise<BurstAlert[]> {
    const raw = await this.ignite.get('bursts', 'active');
    if (!raw) return [];
    return JSON.parse(raw) as BurstAlert[];
  }
}
