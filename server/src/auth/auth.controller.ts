
import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    username: string;
    role: string;
  };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(
    @Body() dto: RegisterDto,
    @Req() request: Request,
  ) {
    return this.authService.register(dto, {
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
    });
  }

  @Post('login')
  login(
    @Body() dto: LoginDto,
    @Req() request: Request,
  ) {
    return this.authService.login(dto, {
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
    });
  }

  // ================= VERIFY PASSWORD RESET =================

  @Post('forgot-password/verify')
  async verifyUserForReset(@Body() dto: ForgotPasswordDto) {
    const data = await this.authService.verifyUserForReset(dto);

    return {
      success: true,
      message: 'Verification successful',
      ...data,
    };
  }

  // ================= RESET PASSWORD =================

  @Post('forgot-password/reset/:userId')
  async resetPassword(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() dto: ResetPasswordDto,
  ) {
    await this.authService.resetPassword(userId, dto);

    return {
      success: true,
      message: 'Password updated successfully',
    };
  }

  // ================= CURRENT USER =================

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getCurrentUser(@Req() request: AuthenticatedRequest) {
    const { id, email, role } = request.user;

    return {
      success: true,
      user: { id, email, role },
    };
  }
}
