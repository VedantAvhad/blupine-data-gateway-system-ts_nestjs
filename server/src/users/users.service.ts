
import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  async findAll() {
    const result = await this.databaseService.query(
      `SELECT id, username, email, role
       FROM users
       ORDER BY id DESC`,
    );

    return result.rows;
  }

  async findById(id: number) {
    const result = await this.databaseService.query(
      `SELECT id, username, email, role
       FROM users
       WHERE id = $1`,
      [id],
    );

    return result.rows[0] ?? null;
  }

  async update(
    targetUserId: number,
    currentUserId: number,
    dto: UpdateUserDto,
  ) {
    if (targetUserId === currentUserId) {
      throw new BadRequestException(
        'You cannot edit your own account',
      );
    }

    const updates: Record<string, string> = {};

    if (dto.username !== undefined) {
      const username = dto.username.trim();

      if (!username) {
        throw new BadRequestException(
          'Username cannot be empty',
        );
      }

      updates.username = username;
    }

    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase();

      if (!email) {
        throw new BadRequestException(
          'Email cannot be empty',
        );
      }

      updates.email = email;
    }

    if (dto.role !== undefined) {
      updates.role = dto.role;
    }

    if (Object.keys(updates).length === 0) {
      throw new BadRequestException(
        'At least one field is required',
      );
    }

    return this.databaseService.transaction(async (client) => {
      const targetResult = await client.query(
        `SELECT id, role
         FROM users
         WHERE id = $1
         FOR UPDATE`,
        [targetUserId],
      );

      const targetUser = targetResult.rows[0];

      if (!targetUser) {
        throw new NotFoundException('User not found');
      }

      if (targetUser.role === 'ADMIN') {
        throw new ForbiddenException(
          'You cannot edit another admin',
        );
      }

      const columns = Object.keys(updates);
      const values = Object.values(updates);

      const setClause = columns
        .map((column, index) => `${column} = $${index + 1}`)
        .join(', ');

      try {
        const result = await client.query(
          `UPDATE users
           SET ${setClause}
           WHERE id = $${values.length + 1}
           RETURNING id, username, email, role`,
          [...values, targetUserId],
        );

        return result.rows[0];
      } catch (error) {
        if (
          typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          error.code === '23505'
        ) {
          throw new ConflictException(
            'Email is already registered',
          );
        }

        throw error;
      }
    });
  }

  async remove(
    targetUserId: number,
    currentUserId: number,
  ) {
    if (targetUserId === currentUserId) {
      throw new BadRequestException(
        'You cannot delete your own account',
      );
    }

    return this.databaseService.transaction(async (client) => {
      const targetResult = await client.query(
        `SELECT id, role
         FROM users
         WHERE id = $1
         FOR UPDATE`,
        [targetUserId],
      );

      const targetUser = targetResult.rows[0];

      if (!targetUser) {
        throw new NotFoundException('User not found');
      }

      if (targetUser.role === 'ADMIN') {
        throw new ForbiddenException(
          'You cannot delete another admin',
        );
      }

      try {
        const result = await client.query(
          `DELETE FROM users
           WHERE id = $1
           RETURNING id, username, email, role`,
          [targetUserId],
        );

        return {
          message: 'User deleted successfully',
          data: result.rows[0],
        };
      } catch (error) {
        if (
          typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          error.code === '23503'
        ) {
          throw new ConflictException(
            'User cannot be deleted because related records reference this account',
          );
        }

        throw error;
      }
    });
  }
}
