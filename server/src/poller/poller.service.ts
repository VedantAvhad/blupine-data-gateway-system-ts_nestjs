
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { PollerHeartbeatDto } from './dto/poller-heartbeat.dto.js';

@Injectable()
export class PollerService {
  constructor(private readonly db: DatabaseService) {}

  async updateHeartbeat(data: PollerHeartbeatDto): Promise<void> {
    const {
      pollerName,
      status = 'ONLINE',
      lastError = null,
    } = data;

    await this.db.query(
      `
      INSERT INTO poller_heartbeat (
        poller_name,
        status,
        last_seen,
        last_error,
        updated_at
      )
      VALUES ($1, $2, NOW(), $3, NOW())

      ON CONFLICT (poller_name)
      DO UPDATE SET
        status = EXCLUDED.status,
        last_seen = NOW(),
        last_error = EXCLUDED.last_error,
        updated_at = NOW()
      `,
      [pollerName, status, lastError],
    );
  }

  async getPollerHealth() {
    const result = await this.db.query(
      `
      SELECT
        poller_name,
        CASE
          WHEN status = 'ONLINE'
            AND last_seen >= NOW() - INTERVAL '3 minutes'
          THEN 'ONLINE'
          ELSE 'OFFLINE'
        END AS effective_status,
        last_seen,
        last_error,
        updated_at
      FROM poller_heartbeat
      ORDER BY poller_name
      `,
    );

    return result.rows;
  }
}
