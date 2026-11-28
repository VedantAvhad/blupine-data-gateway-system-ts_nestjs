
import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { UsersService } from './users.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

interface AuthenticatedUser {
  id: number;
  email: string;
  username: string;
  role: string;
}

@Controller('auth/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  // GET ALL USERS
  @Get()
  async findAll() {
    const users = await this.usersService.findAll();

    return {
      success: true,
      users,
    };
  }

  // GET USER BY ID
  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ) {
    const user = await this.usersService.findById(id);

    if (!user) {
    throw new NotFoundException({
        success: false,
        error: 'User not found',
    });
    }

    return {
      success: true,
      user,
    };
  }

  // UPDATE USER
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    const user = await this.usersService.update(
      id,
      currentUser.id,
      dto,
    );

    return {
      success: true,
      message: 'User updated successfully',
      user,
    };
  }

  // DELETE USER
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    const result = await this.usersService.remove(
      id,
      currentUser.id,
    );

    return {
      success: true,
      message: result.message,
    };
  }
}
