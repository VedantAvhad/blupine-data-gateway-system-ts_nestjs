import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AnalyticsService } from './analytics.service.js';
import { AnalyticsQueryDto } from './dto/analytics-query.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
  ) {}

  @Get('hourly/:deviceId')
  async getHourlyAnalytics(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @Query() query: AnalyticsQueryDto,
  ) {
    return {
      success: true,
      message: 'Hourly analytics fetched',
      data: await this.analyticsService.getHourlyAnalytics(deviceId, query),
    };
  }

  @Get('daily/:deviceId')
  async getDailyAnalytics(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @Query() query: AnalyticsQueryDto,
  ) {
    return {
      success: true,
      message: 'Daily analytics fetched',
      data: await this.analyticsService.getDailyAnalytics(deviceId, query),
    };
  }

  @Get('latest/:deviceId')
  async getLatestAnalytics(
    @Param('deviceId', ParseIntPipe) deviceId: number,
  ) {
    return {
      success: true,
      message: 'Latest analytics fetched',
      data: await this.analyticsService.getLatestAnalytics(deviceId),
    };
  }

  @Get('plant/:plantId/hourly')
    async getPlantHourlyAnalytics(
    @Param('plantId', ParseIntPipe) plantId: number,
    @Query() query: AnalyticsQueryDto,
    ) {
    return {
        success: true,
        message: 'Plant hourly analytics fetched',
        data: await this.analyticsService.getPlantHourlyAnalytics(
        plantId,
        query,
        ),
    };
  }

@Get('plant/:plantId/daily')
    async getPlantDailyAnalytics(
    @Param('plantId', ParseIntPipe) plantId: number,
    @Query() query: AnalyticsQueryDto,
    ) {
    return {
        success: true,
        message: 'Plant daily analytics fetched',
        data: await this.analyticsService.getPlantDailyAnalytics(
        plantId,
        query,
        ),
    };
  }

  @Get('plant/:plantId/summary')
    async getPlantSummary(
    @Param('plantId', ParseIntPipe) plantId: number,
    ) {
    const data = await this.analyticsService.getPlantSummary(plantId);

    return {
        success: true,
        message: 'Plant summary fetched',
        data,
    };
  }
}