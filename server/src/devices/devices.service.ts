import {
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { CreateDeviceDto } from './dto/create-device.dto.js';
import { UpdateDeviceDto } from './dto/update-device.dto.js';

function isPostgresError(
  error: unknown,
): error is Error & { code: string } {
  return (
    error instanceof Error &&
    'code' in error &&
    typeof error.code === 'string'
  );
}

export interface PollerConfigRow {
  id: number;
  device_name: string;
  ip: string;
  port: number;
  slave_id: number;
  protocol: string;
  address: number | null;
  function_code: number;
  type: string;
  multiplier: number;
  unit: string | null;
  display_name: string;
  tag: string;
  category: string | null;
  is_bitwise: boolean;
  endian: string | null;
  bit_position: number | null;
  bit_name: string | null;
}

export interface PollerRegister {
  address: number;
  count: number;
  function_code: number;
  type: string;
  scale: number;
  unit: string | null;
  tag: string;
  name: string;
  category: string | null;
  is_bitwise: boolean;
  endian: string;
  bits: { bit: number; name: string | null }[];
}

export interface PollerDevice {
  device_name: string;
  ip: string;
  port: number;
  slave_id: number;
  protocol: string;
  registers: PollerRegister[];
}

@Injectable()
export class DevicesService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // CREATE
  async create(dto: CreateDeviceDto) {
    try {
      const result = await this.databaseService.query(
        `INSERT INTO devices
          (name, model_id, plant_id, ip, port, slave_id, protocol)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          dto.name,
          dto.modelId,
          dto.plantId,
          dto.ip,
          dto.port,
          dto.slaveId,
          dto.protocol,
        ],
      );

      return result.rows[0];
    } catch (error: unknown) {
      if (isPostgresError(error)) {
        if (error.code === '23505') {
          throw new ConflictException(
            'Device already exists (IP + Port + Slave ID)',
          );
        }

        if (error.code === '23503') {
          throw new ConflictException(
            'Invalid model ID or plant ID',
          );
        }
      }

      throw error;
    }
  }

  // GET ALL DEVICES
  async findAll() {
    const result = await this.databaseService.query(`
      SELECT
        d.*,
        p.name AS plant_name,
        mo.name AS model_name,
        m.name AS make_name,
        dt.name AS device_type
      FROM devices d
      JOIN plants p ON d.plant_id = p.id
      JOIN models mo ON d.model_id = mo.id
      JOIN makes m ON mo.make_id = m.id
      JOIN device_types dt ON m.device_type_id = dt.id
      ORDER BY d.created_at DESC
    `);

    return result.rows;
  }

  // UPDATE
  async update(id: number, dto: UpdateDeviceDto) {
    try {
      const result = await this.databaseService.query(
        `UPDATE devices SET
          name = $1,
          model_id = $2,
          plant_id = $3,
          ip = $4,
          port = $5,
          slave_id = $6,
          protocol = $7
         WHERE id = $8
         RETURNING *`,
        [
          dto.name,
          dto.modelId,
          dto.plantId,
          dto.ip,
          dto.port,
          dto.slaveId,
          dto.protocol,
          id,
        ],
      );

      return result.rows[0] ?? null;
    } catch (error: unknown) {
      if (isPostgresError(error)) {
        if (error.code === '23505') {
          throw new ConflictException(
            'Duplicate device (IP + Port + Slave ID)',
          );
        }

        if (error.code === '23503') {
          throw new ConflictException(
            'Invalid model ID or plant ID',
          );
        }
      }

      throw error;
    }
  }

  // DELETE
  async remove(id: number) {
    const result = await this.databaseService.query(
      `DELETE FROM devices
       WHERE id = $1
       RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return null;
    }

    return {
      message: 'Device deleted',
      data: result.rows[0],
    };
  }

  // HELPER
  private getRegisterCount(type: string | null): number {
    if (!type) return 1;

    const normalized = String(type).toUpperCase();

    if (normalized.includes('64')) return 4;
    if (normalized.includes('32')) return 2;

    return 1;
  }

  // POLLER CONFIG
  async getPollerConfig() {
    const result = await this.databaseService.query<PollerConfigRow>(`
      SELECT
        d.id,
        d.name AS device_name,
        d.ip,
        d.port,
        d.slave_id,
        d.protocol,
        r.address,
        r.function_code,
        r.type,
        r.multiplier,
        r.unit,
        r.display_name,
        r.tag,
        r.category,
        r.is_bitwise,
        r.endian,
        rb.bit_position,
        rb.name AS bit_name
      FROM devices d
      JOIN models mo ON d.model_id = mo.id
      JOIN registers r ON r.model_id = mo.id
      LEFT JOIN register_bits rb ON rb.register_id = r.id
      ORDER BY d.id, r.address
    `);

    const map: Record<number, PollerDevice> = {};

    for (const row of result.rows) {
      if (!map[row.id]) {
        map[row.id] = {
          device_name: row.device_name,
          ip: row.ip,
          port: row.port,
          slave_id: row.slave_id,
          protocol: row.protocol,
          registers: [],
        };
      }

      if (row.address === null || row.address === undefined) {
        continue;
      }

      let register = map[row.id].registers.find(
        (item) =>
          item.address === row.address &&
          item.tag === row.tag,
      );

      if (!register) {
        register = {
          address: row.address,
          count: this.getRegisterCount(row.type),
          function_code: row.function_code,
          type: row.type,
          scale: row.multiplier,
          unit: row.unit,
          tag: row.tag,
          name: row.display_name,
          category: row.category,
          is_bitwise: row.is_bitwise,
          endian: row.endian || 'BIG',
          bits: [],
        };

        map[row.id].registers.push(register);
      }

      if (row.bit_position !== null) {
        register.bits.push({
          bit: row.bit_position,
          name: row.bit_name,
        });
      }
    }

    return Object.values(map);
  }

  // DEVICE HEALTH
  async getDeviceHealth() {
    const result = await this.databaseService.query(`
      SELECT
        d.id,
        d.name,
        dh.status,
        CASE
          WHEN dh.last_seen IS NULL THEN 'NOT_SEEN'
          WHEN dh.last_seen >= NOW() - INTERVAL '30 seconds'
            THEN 'ONLINE'
          ELSE 'OFFLINE'
        END AS effective_status,
        dh.last_seen,
        dh.reconnect_count,
        dh.last_error,
        dh.updated_at
      FROM devices d
      LEFT JOIN device_health dh ON d.id = dh.device_id
      ORDER BY d.name ASC
    `);

    return result.rows;
  }
}