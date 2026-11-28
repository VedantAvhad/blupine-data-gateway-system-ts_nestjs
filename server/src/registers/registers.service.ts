import {
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { CreateRegisterDto } from './dto/create-register.dto.js';
import { UpdateRegisterDto } from './dto/update-register.dto.js';

function isPostgresError(
  error: unknown,
): error is Error & { code: string } {
  return (
    error instanceof Error &&
    'code' in error &&
    typeof error.code === 'string'
  );
}

@Injectable()
export class RegistersService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // CREATE REGISTER
  async create(dto: CreateRegisterDto) {
    try {
      const result = await this.databaseService.query(
        `INSERT INTO registers (
          model_id,
          address,
          function_code,
          type,
          multiplier,
          unit,
          display_name,
          tag,
          category,
          is_bitwise,
          description
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        RETURNING *`,
        [
          dto.modelId,
          dto.address,
          dto.function_code,
          dto.type,
          dto.multiplier || 1,
          dto.unit || null,
          dto.display_name,
          dto.tag || null,
          dto.category || null,
          dto.is_bitwise || false,
          dto.description || null,
        ],
      );

      return result.rows[0];
    } catch (error: unknown) {
      if (isPostgresError(error)) {
        if (error.code === '23505') {
          throw new ConflictException('Duplicate entry');
        }

        if (error.code === '23503') {
          throw new ConflictException('Invalid model ID');
        }
      }

      throw error;
    }
  }

  // GET REGISTERS BY MODEL
  async findByModel(modelId: number) {
    const result = await this.databaseService.query(
      `SELECT *
       FROM registers
       WHERE model_id = $1
       ORDER BY address ASC`,
      [modelId],
    );

    return result.rows;
  }

  // UPDATE REGISTER
  async update(id: number, dto: UpdateRegisterDto) {
    try {
      const result = await this.databaseService.query(
        `UPDATE registers SET
          address = $1,
          function_code = $2,
          type = $3,
          multiplier = $4,
          unit = $5,
          display_name = $6,
          tag = $7,
          category = $8,
          is_bitwise = $9,
          description = $10
        WHERE id = $11
        RETURNING *`,
        [
          dto.address,
          dto.function_code,
          dto.type,
          dto.multiplier || 1,
          dto.unit || null,
          dto.display_name,
          dto.tag || null,
          dto.category || null,
          dto.is_bitwise || false,
          dto.description || null,
          id,
        ],
      );

      return result.rows[0] ?? null;
    } catch (error: unknown) {
      if (isPostgresError(error)) {
        if (error.code === '23505') {
          throw new ConflictException('Duplicate entry');
        }
      }

      throw error;
    }
  }

  // DELETE REGISTER
  async remove(id: number) {
    try {
      const result = await this.databaseService.query(
        `DELETE FROM registers
         WHERE id = $1
         RETURNING *`,
        [id],
      );

      if (result.rows.length === 0) {
        return null;
      }

      return {
        message: 'Register deleted',
        data: result.rows[0],
      };
    } catch (error: unknown) {
      if (isPostgresError(error) && error.code === '23503') {
        throw new ConflictException(
          'Cannot delete register because it is referenced by other records',
        );
      }

      throw error;
    }
  }
}