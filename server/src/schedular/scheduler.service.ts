import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DatabaseService } from '../database/database.service.js';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  @Cron('*/10 * * * *')
  async aggregateDailyTelemetry(): Promise<void> {
    try {
      const result = await this.databaseService.query(`
        INSERT INTO device_values_day (
          device_id,
          tag,
          day_bucket,
          avg_value,
          min_value,
          max_value
        )
        SELECT
          device_id,
          tag,
          DATE(created_at) AS day_bucket,
          AVG(value),
          MIN(value),
          MAX(value)
        FROM device_values
        WHERE created_at >= CURRENT_DATE - INTERVAL '2 days'
          AND created_at < CURRENT_DATE + INTERVAL '1 day'
          AND device_id IS NOT NULL
          AND tag IS NOT NULL
        GROUP BY
          device_id,
          tag,
          DATE(created_at)
        ON CONFLICT (device_id, tag, day_bucket)
        DO UPDATE SET
          avg_value = EXCLUDED.avg_value,
          min_value = EXCLUDED.min_value,
          max_value = EXCLUDED.max_value
      `);

      this.logger.log(
        `Daily telemetry aggregation completed. Rows affected: ${result.rowCount}`,
      );
    } catch (error) {
      this.logger.error(
        'Daily telemetry aggregation failed',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
  @Cron('0 0 1 * * *')
    async cleanupRawTelemetry(): Promise<void> {
    try {
        const result = await this.databaseService.query(`
        WITH expired_days AS (
            SELECT DISTINCT DATE(created_at) AS day_bucket
            FROM device_values
            WHERE created_at < DATE_TRUNC('day', NOW()) - INTERVAL '30 days'
        ),
        daily_stats AS (
            SELECT
            dv.device_id,
            dv.tag,
            ed.day_bucket,
            AVG(dv.value) AS avg_value,
            MIN(dv.value) AS min_value,
            MAX(dv.value) AS max_value
            FROM device_values dv
            JOIN expired_days ed
            ON dv.created_at >= ed.day_bucket
            AND dv.created_at < ed.day_bucket + INTERVAL '1 day'
            WHERE dv.device_id IS NOT NULL
            AND dv.tag IS NOT NULL
            GROUP BY dv.device_id, dv.tag, ed.day_bucket
        ),
        upserted AS (
            INSERT INTO device_values_day (
            device_id, tag, day_bucket,
            avg_value, min_value, max_value
            )
            SELECT
            device_id, tag, day_bucket,
            avg_value, min_value, max_value
            FROM daily_stats
            ON CONFLICT (device_id, tag, day_bucket)
            DO UPDATE SET
            avg_value = EXCLUDED.avg_value,
            min_value = EXCLUDED.min_value,
            max_value = EXCLUDED.max_value
            RETURNING 1
        ),
        deleted AS (
            DELETE FROM device_values
            WHERE created_at < DATE_TRUNC('day', NOW()) - INTERVAL '30 days'
            AND device_id IS NOT NULL
            AND tag IS NOT NULL
            AND EXISTS (SELECT 1 FROM upserted)
            RETURNING 1
        )
        SELECT
            (SELECT COUNT(*) FROM upserted) AS aggregated_groups,
            (SELECT COUNT(*) FROM deleted) AS deleted_rows
        `);

        this.logger.log(
        `Retention completed. Aggregated groups: ${result.rows[0].aggregated_groups}, deleted rows: ${result.rows[0].deleted_rows}`,
        );
    } catch (error) {
        this.logger.error(
        'Raw telemetry retention failed',
        error instanceof Error ? error.stack : String(error),
        );
    }
    }
}