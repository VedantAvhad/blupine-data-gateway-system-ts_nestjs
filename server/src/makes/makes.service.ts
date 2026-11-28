
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { CreateMakeDto } from './dto/create-make.dto.js';
import { UpdateMakeDto } from './dto/update-make.dto.js';

@Injectable()
export class MakesService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // ================= CREATE =================

  async createMake(dto: CreateMakeDto) {
    try {
      const result = await this.databaseService.query(
        `INSERT INTO makes (name, device_type_id)
         VALUES ($1, $2)
         RETURNING *`,
        [dto.name, dto.deviceTypeId],
      );

      return result.rows[0];
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================= GET BY DEVICE TYPE =================

  async getMakes(deviceTypeId: number) {
    const result = await this.databaseService.query(
      `SELECT *
       FROM makes
       WHERE device_type_id = $1
       ORDER BY id DESC`,
      [deviceTypeId],
    );

    return result.rows;
  }

  // ================= UPDATE =================

  async updateMake(id: number, dto: UpdateMakeDto) {
    try {
      const result = await this.databaseService.query(
        `UPDATE makes
         SET name = $1, device_type_id = $2
         WHERE id = $3
         RETURNING *`,
        [dto.name, dto.deviceTypeId, id],
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Make not found');
      }

      return result.rows[0];
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================= DELETE =================

  async deleteMake(id: number) {
    try {
      const result = await this.databaseService.query(
        `DELETE FROM makes
         WHERE id = $1
         RETURNING *`,
        [id],
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Make not found');
      }

      return {
        message: 'Make deleted',
        data: result.rows[0],
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================= DATABASE ERROR HANDLING =================

  private handleDatabaseError(error: unknown): never {
    const dbError = error as { code?: string };

    if (dbError.code === '23505') {
      throw new ConflictException('Duplicate entry');
    }

    if (dbError.code === '23503') {
      throw new ConflictException(
        'Related record does not exist or is still in use',
      );
    }

    throw error;
  }
}