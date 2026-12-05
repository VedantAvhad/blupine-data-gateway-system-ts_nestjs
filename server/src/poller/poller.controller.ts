import {
  Body,
  Controller,
  Get,
  Post,
} from '@nestjs/common';

import { PollerService } from './poller.service.js';
import { PollerHeartbeatDto } from './dto/poller-heartbeat.dto.js';

@Controller('poller')
export class PollerController {
  constructor(private readonly pollerService: PollerService) {}

  @Post('heartbeat')
  async heartbeat(@Body() body: PollerHeartbeatDto) {
    await this.pollerService.updateHeartbeat(body);

    return {
      success: true,
    };
  }

  @Get('health')
  async getHealth() {
    return this.pollerService.getPollerHealth();
  }
}