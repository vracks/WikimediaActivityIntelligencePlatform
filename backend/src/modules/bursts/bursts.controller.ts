import { Controller, Get } from '@nestjs/common';
import { BurstsService } from './bursts.service';

@Controller('bursts')
export class BurstsController {
  constructor(private readonly burstsService: BurstsService) {}

  @Get()
  async getActiveBursts() {
    return this.burstsService.getActiveBursts();
  }
}
