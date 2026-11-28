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
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { CreateRegisterDto } from './dto/create-register.dto.js';
import { UpdateRegisterDto } from './dto/update-register.dto.js';
import { RegistersService } from './registers.service.js';

@Controller('config/registers')
export class RegistersController {
  constructor(
    private readonly registersService: RegistersService,
  ) {}

  // ADMIN ONLY
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() dto: CreateRegisterDto) {
    return this.registersService.create(dto);
  }

  // ANY AUTHENTICATED USER
  @Get(':modelId')
  @UseGuards(JwtAuthGuard)
  async findByModel(
    @Param('modelId', ParseIntPipe) modelId: number,
  ) {
    return this.registersService.findByModel(modelId);
  }

  // ADMIN ONLY
  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRegisterDto,
  ) {
    const data = await this.registersService.update(id, dto);

    if (!data) {
        throw new NotFoundException('Register not found');
    }

    return data;
  }

  // ADMIN ONLY
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.registersService.remove(id);
  }
}