import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Put,
  UseGuards,
} from '@nestjs/common';

import { Request } from 'express';
import { JwtPayload } from '../auth/jwt.strategy.js';

import { AlarmsService } from './alarms.service.js';

import { CreateAlarmRuleDto } from './dto/create-alarm-rule.dto.js';
import { UpdateAlarmRuleDto } from './dto/update-alarm-rule.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}

@Controller('alarms')
@UseGuards(JwtAuthGuard)
export class AlarmsController {
  constructor(
    private readonly alarmsService: AlarmsService,
  ) {}

  @Post('rules')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async createRule(
    @Body() dto: CreateAlarmRuleDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return {
      success: true,
      message: 'Alarm rule created',
      data: await this.alarmsService.createRule(
        dto,
        req.user.id,
      ),
    };
  }

  @Get('rules/:deviceId')
  async getRules(
    @Param('deviceId', ParseIntPipe) deviceId: number,
  ) {
    return {
      success: true,
      message: 'Alarm rules fetched',
      data: await this.alarmsService.getRules(deviceId),
    };
  }

  @Put('rules/:id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async updateRule(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAlarmRuleDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return {
      success: true,
      message: 'Alarm rule updated',
      data: await this.alarmsService.updateRule(
        id,
        dto,
        req.user.id,
      ),
    };
  }

  @Delete('rules/:id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async deleteRule(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return {
      success: true,
      message: 'Alarm rule deleted',
      data: await this.alarmsService.deleteRule(id, req.user.id),
    };
  }

  @Get('active')
    async getActiveAlarms() {
    return {
        success: true,
        message: 'Active alarms fetched',
        data: await this.alarmsService.getActiveAlarms(),
    };
    }
  @Get('history')
    async getAlarmHistory() {
    return {
        success: true,
        message: 'Alarm history fetched',
        data: await this.alarmsService.getAlarmHistory(),
    };
    }

    @Patch(':id/acknowledge')
    async acknowledgeAlarm(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
    ) {
    return {
        success: true,
        message: 'Alarm acknowledged',
        data: await this.alarmsService.acknowledgeAlarm(
        id,
        req.user.id,
        ),
    };
    }
}