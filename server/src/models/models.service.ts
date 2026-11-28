import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { CreateModelDto } from './dto/create-model.dto.js';
import { UpdateModelDto } from './dto/update-model.dto.js';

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
export class ModelsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreateModelDto) {
    try {
      const result = await this.databaseService.query(
        `INSERT INTO models (name, make_id)
         VALUES ($1, $2)
         RETURNING *`,
        [dto.name, dto.makeId],
      );

      return result.rows[0];
    } catch (error: unknown) {
        if (isPostgresError(error)) {
            if (error.code === '23503') {
            throw new ConflictException('Invalid make ID');
            }

            if (error.code === '23505') {
            throw new ConflictException('Model already exists');
            }
        }

        throw error;
    }
  }

  async findByMake(makeId: number) {
    const result = await this.databaseService.query(
      `SELECT * FROM models WHERE make_id = $1`,
      [makeId],
    );

    return result.rows;
  }

  async update(id: number, dto: UpdateModelDto) {
    try {
      const result = await this.databaseService.query(
        `UPDATE models
         SET name = $1, make_id = $2
         WHERE id = $3
         RETURNING *`,
        [dto.name, dto.makeId, id],
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Model not found');
      }

      return result.rows[0];
    } catch (error: unknown) {
        if (isPostgresError(error)) {
            if (error.code === '23503') {
            throw new ConflictException('Invalid make ID');
            }

            if (error.code === '23505') {
            throw new ConflictException('Model already exists');
            }
        }

        throw error;
    }
  }

  async remove(id: number) {
    try {
      const result = await this.databaseService.query(
        `DELETE FROM models WHERE id = $1 RETURNING *`,
        [id],
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Model not found');
      }

      return {
        message: 'Model deleted',
        model: result.rows[0],
      };
    } catch (error: unknown) {
        if (isPostgresError(error)) {
            if (error.code === '23503') {
                throw new ConflictException(
                'Cannot delete model because it is being used by other records',
                );
            }
        }

      throw error;
    }
  }
}