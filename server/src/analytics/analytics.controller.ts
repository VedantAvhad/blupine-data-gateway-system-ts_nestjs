import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
  Header,
  NotFoundException,
} from '@nestjs/common';

import { AnalyticsService } from './analytics.service.js';
import { AnalyticsQueryDto } from './dto/analytics-query.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import ExcelJS from 'exceljs';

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

  @Get('hourly/:deviceId/export')
    @Header('Content-Type', 'text/csv; charset=utf-8')
    @Header(
    'Content-Disposition',
    'attachment; filename="device-hourly-analytics.csv"',
    )
    async exportHourlyAnalytics(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @Query() query: AnalyticsQueryDto,
    ) {
    const rows = await this.analyticsService.exportHourlyAnalytics(
        deviceId,
        query,
    );

    const headers = [
        'tag',
        'hour_bucket',
        'avg_value',
        'min_value',
        'max_value',
        'sample_count',
        'unit',
    ];

    const escapeCsv = (value: unknown) => {
        const text = value == null ? '' : String(value);
        return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
        headers.join(','),
        ...rows.map((row) =>
        headers.map((header) => escapeCsv(row[header])).join(','),
        ),
    ].join('\n');

    return '\uFEFF' + csv;
  }

  @Get('daily/:deviceId/export')
    @Header('Content-Type', 'text/csv; charset=utf-8')
    @Header(
    'Content-Disposition',
    'attachment; filename="device-daily-analytics.csv"',
    )
    async exportDailyAnalytics(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @Query() query: AnalyticsQueryDto,
    ) {
    const rows = await this.analyticsService.exportDailyAnalytics(
        deviceId,
        query,
    );

    const headers = [
        'tag',
        'day_bucket',
        'avg_value',
        'min_value',
        'max_value',
    ];

    const escapeCsv = (value: unknown) => {
        const text = value == null ? '' : String(value);
        return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
        headers.join(','),
        ...rows.map((row) =>
        headers.map((header) => escapeCsv(row[header])).join(','),
        ),
    ].join('\n');

    return '\uFEFF' + csv;
  }

  @Get('plant/:plantId/hourly/export')
    @Header('Content-Type', 'text/csv; charset=utf-8')
    @Header(
    'Content-Disposition',
    'attachment; filename="plant-hourly-analytics.csv"',
    )
    async exportPlantHourlyAnalytics(
    @Param('plantId', ParseIntPipe) plantId: number,
    @Query() query: AnalyticsQueryDto,
    ) {
    const rows = await this.analyticsService.exportPlantHourlyAnalytics(
        plantId,
        query,
    );

    const headers = [
        'device_id',
        'device_name',
        'tag',
        'hour_bucket',
        'avg_value',
        'min_value',
        'max_value',
        'sample_count',
        'unit',
    ];

    const escapeCsv = (value: unknown) => {
        const text = value == null ? '' : String(value);
        return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
        headers.join(','),
        ...rows.map((row) =>
        headers.map((header) => escapeCsv(row[header])).join(','),
        ),
    ].join('\n');

    return '\uFEFF' + csv;
  }

  @Get('plant/:plantId/daily/export')
    @Header('Content-Type', 'text/csv; charset=utf-8')
    @Header(
    'Content-Disposition',
    'attachment; filename="plant-daily-analytics.csv"',
    )
    async exportPlantDailyAnalytics(
    @Param('plantId', ParseIntPipe) plantId: number,
    @Query() query: AnalyticsQueryDto,
    ) {
    const rows = await this.analyticsService.exportPlantDailyAnalytics(
        plantId,
        query,
    );

    const headers = [
        'device_id',
        'device_name',
        'tag',
        'day_bucket',
        'avg_value',
        'min_value',
        'max_value',
    ];

    const escapeCsv = (value: unknown) => {
        const text = value == null ? '' : String(value);
        return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
        headers.join(','),
        ...rows.map((row) =>
        headers.map((header) => escapeCsv(row[header])).join(','),
        ),
    ].join('\n');

    return '\uFEFF' + csv;
  }

  @Get('plant/:plantId/summary/export')
    @Header('Content-Type', 'text/csv; charset=utf-8')
    @Header(
    'Content-Disposition',
    'attachment; filename="plant-summary.csv"',
    )
    async exportPlantSummary(
    @Param('plantId', ParseIntPipe) plantId: number,
    ) {
    const data = await this.analyticsService.getPlantSummary(plantId);

    if (!data) {
        throw new NotFoundException('Plant not found');
    }

    const headers = [
        'plant_id',
        'plant_name',
        'total_devices',
        'online_devices',
        'offline_devices',
        'devices_reporting_telemetry',
        'latest_telemetry',
    ];

    const escapeCsv = (value: unknown) => {
        const text = value == null ? '' : String(value);
        return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
        headers.join(','),
        headers.map((header) => escapeCsv(data[header])).join(','),
    ].join('\n');

    return '\uFEFF' + csv;
  }

  @Get('hourly/:deviceId/export/excel')
    @Header(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
    @Header(
    'Content-Disposition',
    'attachment; filename="hourly-analytics.xlsx"',
    )
    async exportHourlyAnalyticsExcel(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @Query() query: AnalyticsQueryDto,
    ) {
    const data = await this.analyticsService.exportHourlyAnalytics(
        deviceId,
        query,
    );

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Hourly Analytics');

    worksheet.columns = [
        { header: 'Tag', key: 'tag', width: 25 },
        { header: 'Hour Bucket', key: 'hour_bucket', width: 25 },
        { header: 'Average', key: 'avg_value', width: 15 },
        { header: 'Minimum', key: 'min_value', width: 15 },
        { header: 'Maximum', key: 'max_value', width: 15 },
        { header: 'Sample Count', key: 'sample_count', width: 15 },
        { header: 'Unit', key: 'unit', width: 15 },
    ];

    worksheet.addRows(data);
    worksheet.getRow(1).font = { bold: true };
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    const buffer = await workbook.xlsx.writeBuffer();

    return Buffer.from(buffer);
  }
}