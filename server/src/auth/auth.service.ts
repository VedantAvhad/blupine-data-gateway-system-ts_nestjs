
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { DatabaseService } from '../database/database.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const username = dto.username.trim();
    const email = dto.email.trim().toLowerCase();

    if (!username || !email) {
      throw new BadRequestException('All fields are required');
    }

    const existing = await this.databaseService.query(
      'SELECT id FROM users WHERE email = $1',
      [email],
    );

    if (existing.rows.length > 0) {
      throw new ConflictException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.databaseService.transaction(async (client) => {
      await client.query('LOCK TABLE users IN EXCLUSIVE MODE');

      const countResult = await client.query(
        'SELECT COUNT(*) FROM users',
      );

      const role =
        Number(countResult.rows[0].count) === 0 ? 'ADMIN' : 'USER';

      const result = await client.query(
        `INSERT INTO users (username, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, username, email, role`,
        [username, email, hashedPassword, role],
      );

      return result.rows[0];
    });

    return user;
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    const result = await this.databaseService.query(
      `SELECT id, username, email, password_hash, role
       FROM users WHERE email = $1`,
      [email],
    );

    const user = result.rows[0];

    if (
      !user ||
      !(await bcrypt.compare(dto.password, user.password_hash))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const token = await this.jwtService.signAsync(payload);

    return {
      token,
      user: payload,
    };
  }

  // ================= VERIFY PASSWORD RESET =================

  async verifyUserForReset(dto: ForgotPasswordDto) {
    const email = dto.email.trim().toLowerCase();

    const result = await this.databaseService.query(
      'SELECT id FROM users WHERE email = $1',
      [email],
    );

    const user = result.rows[0];

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return {
      userId: user.id,
    };
  }

  // ================= RESET PASSWORD =================

  async resetPassword(userId: number, dto: ResetPasswordDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const result = await this.databaseService.query(
      `UPDATE users
       SET password_hash = $1
       WHERE id = $2
       RETURNING id`,
      [hashedPassword, userId],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('User not found');
    }

    return {
      success: true,
    };
  }
}
