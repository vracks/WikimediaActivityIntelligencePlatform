import { Injectable } from '@nestjs/common';
import { IgniteProvider } from '../../providers/ignite.provider';
import { TrendingArticle } from '@wai/shared';

@Injectable()
export class TrendingService {
  constructor(private readonly ignite: IgniteProvider) {}

  async getTrending(): Promise<TrendingArticle[]> {
    const raw = await this.ignite.get('trending', 'articles');
    if (!raw) return [];
    return JSON.parse(raw) as TrendingArticle[];
  }
}
