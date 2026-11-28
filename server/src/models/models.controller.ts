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

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateModelDto } from './dto/create-model.dto.js';
import { UpdateModelDto } from './dto/update-model.dto.js';
import { ModelsService } from './models.service.js';

@Controller('models')
@UseGuards(JwtAuthGuard)
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Post()
  async create(@Body() dto: CreateModelDto) {
    const data = await this.modelsService.create(dto);

    return {
      success: true,
      message: 'Model created',
      data,
    };
  }

  @Get(':makeId')
  async findByMake(
    @Param('makeId', ParseIntPipe) makeId: number,
  ) {
    const data = await this.modelsService.findByMake(makeId);

    return {
      success: true,
      message: 'Models fetched',
      data,
    };
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateModelDto,
  ) {
    const data = await this.modelsService.update(id, dto);

    return {
      success: true,
      message: 'Model updated',
      data,
    };
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    const data = await this.modelsService.remove(id);

    return {
      success: true,
      message: 'Model deleted',
      data,
    };
  }
}