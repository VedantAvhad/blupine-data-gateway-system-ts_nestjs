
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

import { MakesService } from './makes.service.js';
import { CreateMakeDto } from './dto/create-make.dto.js';
import { UpdateMakeDto } from './dto/update-make.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('makes')
export class MakesController {
  constructor(
    private readonly makesService: MakesService,
  ) {}

  // ================= CREATE =================

  @UseGuards(JwtAuthGuard)
  @Post()
  async createMake(@Body() dto: CreateMakeDto) {
    const data = await this.makesService.createMake(dto);

    return data;
  }

  // ================= GET BY DEVICE TYPE =================

  @Get(':deviceTypeId')
  async getMakes(
    @Param('deviceTypeId', ParseIntPipe) deviceTypeId: number,
  ) {
    return this.makesService.getMakes(deviceTypeId);
  }

  // ================= UPDATE =================

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateMake(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMakeDto,
  ) {
    return this.makesService.updateMake(id, dto);
  }

  // ================= DELETE =================

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteMake(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.makesService.deleteMake(id);
  }
}