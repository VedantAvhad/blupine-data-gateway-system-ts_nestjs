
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

import { PlantsService } from './plants.service.js';
import { CreatePlantDto } from './dto/create-plant.dto.js';
import { UpdatePlantDto } from './dto/update-plant.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('plants')
@UseGuards(JwtAuthGuard)
export class PlantsController {
  constructor(
    private readonly plantsService: PlantsService,
  ) {}

  // ================= CREATE =================

  @Post()
  async createPlant(@Body() dto: CreatePlantDto) {
    const data = await this.plantsService.createPlant(dto);

    return {
      success: true,
      message: 'Plant created',
      data,
    };
  }

  // ================= GET =================

  @Get()
  async getPlants() {
    const data = await this.plantsService.getPlants();

    return {
      success: true,
      message: 'Plants fetched',
      data,
    };
  }

  // ================= UPDATE =================

  @Put(':id')
  async updatePlant(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePlantDto,
  ) {
    const data = await this.plantsService.updatePlant(id, dto);

    return {
      success: true,
      message: 'Plant updated',
      data,
    };
  }

  // ================= DELETE =================

  @Delete(':id')
  async deletePlant(
    @Param('id', ParseIntPipe) id: number,
  ) {
    const data = await this.plantsService.deletePlant(id);

    return {
      success: true,
      message: 'Plant deleted',
      data,
    };
  }
}