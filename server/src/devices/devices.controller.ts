import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateDeviceDto } from './dto/create-device.dto.js';
import { UpdateDeviceDto } from './dto/update-device.dto.js';
import { DevicesService } from './devices.service.js';

@Controller('devices')
export class DevicesController {
  constructor(
    private readonly devicesService: DevicesService,
  ) {}

  // PUBLIC: POLLER CONFIG
  @Get('poller-config')
  async getPollerConfig() {
    const data = await this.devicesService.getPollerConfig();

    return {
      success: true,
      data,
    };
  }

  // AUTHENTICATED: DEVICE HEALTH
  @Get('health')
  @UseGuards(JwtAuthGuard)
  async getDeviceHealth() {
    const data = await this.devicesService.getDeviceHealth();

    return {
      success: true,
      data,
    };
  }

  // CREATE
  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateDeviceDto) {
    const data = await this.devicesService.create(dto);

    return {
      success: true,
      message: 'Device created successfully',
      data,
    };
  }

  // GET ALL
  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    const data = await this.devicesService.findAll();

    return {
      success: true,
      message: 'Devices fetched',
      data,
    };
  }

  // UPDATE
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeviceDto,
  ) {
    const data = await this.devicesService.update(id, dto);

    if (!data) {
        throw new NotFoundException('Device not found');
    }

    return {
      success: true,
      message: 'Device updated successfully',
      data,
    };
  }

  // DELETE
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    const data = await this.devicesService.remove(id);

    return {
      success: true,
      message: 'Device deleted',
      data,
    };
  }
}