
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
} from '@nestjs/common';

import { DeviceTypesService } from './device-types.service.js';
import { CreateDeviceTypeDto } from './dto/create-device-type.dto.js';
import { UpdateDeviceTypeDto } from './dto/update-device-type.dto.js';
import { AssignDeviceTypeDto } from './dto/assign-device-type.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller()
export class DeviceTypesController {
  constructor(
    private readonly deviceTypesService: DeviceTypesService,
  ) {}

  // ================= CREATE =================

  @UseGuards(JwtAuthGuard)
  @Post('device-types')
  async createDeviceType(@Body() dto: CreateDeviceTypeDto) {
    const data =
      await this.deviceTypesService.createDeviceType(dto);

    return {
      success: true,
      message: 'Device type created',
      data,
    };
  }

  // ================= GET ALL =================

  @Get('device-types')
  async getDeviceTypes() {
    const data = await this.deviceTypesService.getDeviceTypes();

    return data;
  }

  // ================= UPDATE =================

  @UseGuards(JwtAuthGuard)
  @Put('device-types/:id')
  async updateDeviceType(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeviceTypeDto,
  ) {
    const data =
      await this.deviceTypesService.updateDeviceType(id, dto);

    return data;
  }

  // ================= DELETE =================

  @UseGuards(JwtAuthGuard)
  @Delete('device-types/:id')
  async deleteDeviceType(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.deviceTypesService.deleteDeviceType(id);
  }

  // ================= ASSIGN TO PLANT =================

  @UseGuards(JwtAuthGuard)
  @Post('assign-device-type')
  async assignDeviceType(@Body() dto: AssignDeviceTypeDto) {
    const data =
      await this.deviceTypesService.assignDeviceTypeToPlant(dto);

    return {
      message: data
        ? 'Assigned successfully'
        : 'Assignment already exists',
      data,
    };
  }
}
