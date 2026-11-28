
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { CreateDeviceTypeDto } from './dto/create-device-type.dto.js';
import { UpdateDeviceTypeDto } from './dto/update-device-type.dto.js';
import { AssignDeviceTypeDto } from './dto/assign-device-type.dto.js';

@Injectable()
export class DeviceTypesService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // ================= CREATE =================

  async createDeviceType(dto: CreateDeviceTypeDto) {
    try {
      const result = await this.databaseService.query(
        `INSERT INTO device_types (name)
         VALUES ($1)
         RETURNING *`,
        [dto.name],
      );

      return result.rows[0];
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================= GET ALL =================

  async getDeviceTypes() {
    const result = await this.databaseService.query(
      'SELECT * FROM device_types ORDER BY id DESC',
    );

    return result.rows;
  }

  // ================= UPDATE =================

  async updateDeviceType(
    id: number,
    dto: UpdateDeviceTypeDto,
  ) {
    try {
      const result = await this.databaseService.query(
        `UPDATE device_types
         SET name = $1
         WHERE id = $2
         RETURNING *`,
        [dto.name, id],
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Device type not found');
      }

      return result.rows[0];
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================= DELETE =================

  async deleteDeviceType(id: number) {
    try {
      const result = await this.databaseService.query(
        `DELETE FROM device_types
         WHERE id = $1
         RETURNING *`,
        [id],
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Device type not found');
      }

      return {
        message: 'Device type deleted',
        data: result.rows[0],
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================= ASSIGN TO PLANT =================

  async assignDeviceTypeToPlant(dto: AssignDeviceTypeDto) {
    try {
      const result = await this.databaseService.query(
        `INSERT INTO plant_device_types (
           plant_id,
           device_type_id
         )
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING
         RETURNING *`,
        [dto.plantId, dto.deviceTypeId],
      );

      return result.rows[0] ?? null;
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
