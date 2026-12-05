import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { AnalyticsQueryDto } from './dto/analytics-query.dto.js';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly db: DatabaseService,
  ) {}

  private getPagination(query: AnalyticsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 100;
    const offset = (page - 1) * limit;

    return { page, limit, offset };
  }

  private validateRange(query: AnalyticsQueryDto) {
    if (query.from && query.to) {
      if (new Date(query.from) > new Date(query.to)) {
        throw new BadRequestException(
          'From date cannot be after to date',
        );
      }
    }
  }

  async getHourlyAnalytics(
    deviceId: number,
    query: AnalyticsQueryDto,
    ) {
    this.validateRange(query);

    const { page, limit, offset } = this.getPagination(query);

    const countResult = await this.db.query(
        `SELECT COUNT(*)::int AS total_records
        FROM (
        SELECT tag, DATE_TRUNC('hour', created_at)
        FROM device_values
        WHERE device_id = $1
            AND ($2::timestamp IS NULL OR created_at >= $2)
            AND ($3::timestamp IS NULL OR created_at <= $3)
        GROUP BY tag, DATE_TRUNC('hour', created_at)
        ) AS grouped_data`,
        [deviceId, query.from ?? null, query.to ?? null],
    );

    const result = await this.db.query(
        `SELECT
        tag,
        DATE_TRUNC('hour', created_at) AS hour_bucket,
        AVG(value) AS avg_value,
        MIN(value) AS min_value,
        MAX(value) AS max_value,
        COUNT(value) AS sample_count,
        MAX(unit) AS unit
        FROM device_values
        WHERE device_id = $1
        AND ($2::timestamp IS NULL OR created_at >= $2)
        AND ($3::timestamp IS NULL OR created_at <= $3)
        GROUP BY tag, DATE_TRUNC('hour', created_at)
        ORDER BY hour_bucket DESC, tag
        LIMIT $4 OFFSET $5`,
        [deviceId, query.from ?? null, query.to ?? null, limit, offset],
    );

    const totalRecords = countResult.rows[0].total_records;

    return {
        data: result.rows,
        pagination: {
        page,
        limit,
        totalRecords,
        totalPages: Math.ceil(totalRecords / limit),
        },
    };
  }

  async getDailyAnalytics(
    deviceId: number,
    query: AnalyticsQueryDto,
    ) {
    this.validateRange(query);

    const { page, limit, offset } = this.getPagination(query);

    const countResult = await this.db.query(
        `SELECT COUNT(*)::int AS total_records
        FROM device_values_day
        WHERE device_id = $1
        AND ($2::date IS NULL OR day_bucket >= $2::date)
        AND ($3::date IS NULL OR day_bucket <= $3::date)`,
        [deviceId, query.from ?? null, query.to ?? null],
    );

    const result = await this.db.query(
        `SELECT
        tag,
        day_bucket,
        avg_value,
        min_value,
        max_value
        FROM device_values_day
        WHERE device_id = $1
        AND ($2::date IS NULL OR day_bucket >= $2::date)
        AND ($3::date IS NULL OR day_bucket <= $3::date)
        ORDER BY day_bucket DESC, tag
        LIMIT $4 OFFSET $5`,
        [deviceId, query.from ?? null, query.to ?? null, limit, offset],
    );

    const totalRecords = countResult.rows[0].total_records;

    return {
        data: result.rows,
        pagination: {
        page,
        limit,
        totalRecords,
        totalPages: Math.ceil(totalRecords / limit),
        },
    };
  }

  async getLatestAnalytics(deviceId: number) {
    const result = await this.db.query(
      `SELECT
         tag,
         value,
         unit,
         updated_at
       FROM device_latest
       WHERE device_id = $1
       ORDER BY tag`,
      [deviceId],
    );

    return result.rows;
  }

  async getPlantHourlyAnalytics(
    plantId: number,
    query: AnalyticsQueryDto,
    ) {
    this.validateRange(query);

    const { page, limit, offset } = this.getPagination(query);

    const countResult = await this.db.query(
        `SELECT COUNT(*)::int AS total_records
        FROM (
        SELECT d.id, dv.tag,
                DATE_TRUNC('hour', dv.created_at)
        FROM device_values dv
        JOIN devices d ON d.id = dv.device_id
        WHERE d.plant_id = $1
            AND ($2::timestamp IS NULL OR dv.created_at >= $2)
            AND ($3::timestamp IS NULL OR dv.created_at <= $3)
        GROUP BY d.id, dv.tag,
                    DATE_TRUNC('hour', dv.created_at)
        ) AS grouped_data`,
        [plantId, query.from ?? null, query.to ?? null],
    );

    const result = await this.db.query(
        `SELECT
        d.id AS device_id,
        d.name AS device_name,
        dv.tag,
        DATE_TRUNC('hour', dv.created_at) AS hour_bucket,
        AVG(dv.value) AS avg_value,
        MIN(dv.value) AS min_value,
        MAX(dv.value) AS max_value,
        COUNT(dv.value) AS sample_count,
        MAX(dv.unit) AS unit
        FROM device_values dv
        JOIN devices d ON d.id = dv.device_id
        WHERE d.plant_id = $1
        AND ($2::timestamp IS NULL OR dv.created_at >= $2)
        AND ($3::timestamp IS NULL OR dv.created_at <= $3)
        GROUP BY d.id, d.name, dv.tag,
                DATE_TRUNC('hour', dv.created_at)
        ORDER BY hour_bucket DESC, d.name, dv.tag
        LIMIT $4 OFFSET $5`,
        [plantId, query.from ?? null, query.to ?? null, limit, offset],
    );

    const totalRecords = countResult.rows[0].total_records;

    return {
        data: result.rows,
        pagination: {
        page,
        limit,
        totalRecords,
        totalPages: Math.ceil(totalRecords / limit),
        },
    };
  }

  async getPlantDailyAnalytics(
    plantId: number,
    query: AnalyticsQueryDto,
    ) {
    this.validateRange(query);

    const { page, limit, offset } = this.getPagination(query);

    const countResult = await this.db.query(
        `SELECT COUNT(*)::int AS total_records
        FROM device_values_day dvd
        JOIN devices d ON d.id = dvd.device_id
        WHERE d.plant_id = $1
        AND ($2::date IS NULL OR dvd.day_bucket >= $2::date)
        AND ($3::date IS NULL OR dvd.day_bucket <= $3::date)`,
        [plantId, query.from ?? null, query.to ?? null],
    );

    const result = await this.db.query(
        `SELECT
        d.id AS device_id,
        d.name AS device_name,
        dvd.tag,
        dvd.day_bucket,
        dvd.avg_value,
        dvd.min_value,
        dvd.max_value
        FROM device_values_day dvd
        JOIN devices d ON d.id = dvd.device_id
        WHERE d.plant_id = $1
        AND ($2::date IS NULL OR dvd.day_bucket >= $2::date)
        AND ($3::date IS NULL OR dvd.day_bucket <= $3::date)
        ORDER BY dvd.day_bucket DESC, d.name, dvd.tag
        LIMIT $4 OFFSET $5`,
        [plantId, query.from ?? null, query.to ?? null, limit, offset],
    );

    const totalRecords = countResult.rows[0].total_records;

    return {
        data: result.rows,
        pagination: {
        page,
        limit,
        totalRecords,
        totalPages: Math.ceil(totalRecords / limit),
        },
    };
  }

  async getPlantSummary(plantId: number) {
    const result = await this.db.query(
        `SELECT
        p.id AS plant_id,
        p.name AS plant_name,

        COUNT(d.id)::int AS total_devices,

        COUNT(d.id) FILTER (
            WHERE dh.status = 'ONLINE'
        )::int AS online_devices,

        COUNT(d.id) FILTER (
            WHERE dh.status IS DISTINCT FROM 'ONLINE'
        )::int AS offline_devices,

        COUNT(d.id) FILTER (
            WHERE dl.device_id IS NOT NULL
        )::int AS devices_reporting_telemetry,

        MAX(dl.latest_telemetry) AS latest_telemetry

        FROM plants p
        LEFT JOIN devices d
        ON d.plant_id = p.id

        LEFT JOIN device_health dh
        ON dh.device_id = d.id

        LEFT JOIN (
        SELECT
            device_id,
            MAX(updated_at) AS latest_telemetry
        FROM device_latest
        GROUP BY device_id
        ) dl
        ON dl.device_id = d.id

        WHERE p.id = $1

        GROUP BY p.id, p.name`,
        [plantId],
    );

    return result.rows[0] ?? null;
  }

  async exportHourlyAnalytics(
    deviceId: number,
    query: AnalyticsQueryDto,
    ) {
    this.validateRange(query);

    const result = await this.db.query(
        `SELECT
        tag,
        DATE_TRUNC('hour', created_at) AS hour_bucket,
        AVG(value) AS avg_value,
        MIN(value) AS min_value,
        MAX(value) AS max_value,
        COUNT(value) AS sample_count,
        MAX(unit) AS unit
        FROM device_values
        WHERE device_id = $1
        AND ($2::timestamp IS NULL OR created_at >= $2)
        AND ($3::timestamp IS NULL OR created_at <= $3)
        GROUP BY tag, DATE_TRUNC('hour', created_at)
        ORDER BY hour_bucket DESC, tag`,
        [deviceId, query.from ?? null, query.to ?? null],
    );

    return result.rows;
  }

  async exportDailyAnalytics(
    deviceId: number,
    query: AnalyticsQueryDto,
    ) {
    this.validateRange(query);

    const result = await this.db.query(
        `SELECT
        tag,
        day_bucket,
        avg_value,
        min_value,
        max_value
        FROM device_values_day
        WHERE device_id = $1
        AND ($2::date IS NULL OR day_bucket >= $2::date)
        AND ($3::date IS NULL OR day_bucket <= $3::date)
        ORDER BY day_bucket DESC, tag`,
        [deviceId, query.from ?? null, query.to ?? null],
    );

    return result.rows;
  }

  async exportPlantHourlyAnalytics(
    plantId: number,
    query: AnalyticsQueryDto,
    ) {
    this.validateRange(query);

    const result = await this.db.query(
        `SELECT
        d.id AS device_id,
        d.name AS device_name,
        dv.tag,
        DATE_TRUNC('hour', dv.created_at) AS hour_bucket,
        AVG(dv.value) AS avg_value,
        MIN(dv.value) AS min_value,
        MAX(dv.value) AS max_value,
        COUNT(dv.value) AS sample_count,
        MAX(dv.unit) AS unit
        FROM device_values dv
        JOIN devices d ON d.id = dv.device_id
        WHERE d.plant_id = $1
        AND ($2::timestamp IS NULL OR dv.created_at >= $2)
        AND ($3::timestamp IS NULL OR dv.created_at <= $3)
        GROUP BY
        d.id, d.name, dv.tag,
        DATE_TRUNC('hour', dv.created_at)
        ORDER BY hour_bucket DESC, d.name, dv.tag`,
        [plantId, query.from ?? null, query.to ?? null],
    );

    return result.rows;
  }

  async exportPlantDailyAnalytics(
    plantId: number,
    query: AnalyticsQueryDto,
    ) {
    this.validateRange(query);

    const result = await this.db.query(
        `SELECT
        d.id AS device_id,
        d.name AS device_name,
        dvd.tag,
        dvd.day_bucket,
        dvd.avg_value,
        dvd.min_value,
        dvd.max_value
        FROM device_values_day dvd
        JOIN devices d ON d.id = dvd.device_id
        WHERE d.plant_id = $1
        AND ($2::date IS NULL OR dvd.day_bucket >= $2::date)
        AND ($3::date IS NULL OR dvd.day_bucket <= $3::date)
        ORDER BY dvd.day_bucket DESC, d.name, dvd.tag`,
        [plantId, query.from ?? null, query.to ?? null],
    );

    return result.rows;
  }

}