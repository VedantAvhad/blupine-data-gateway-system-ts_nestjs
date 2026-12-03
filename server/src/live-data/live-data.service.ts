import {
  Injectable,
  Logger,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { LiveGateway } from '../websocket/live.gateway.js';
import { AlarmsService } from '../alarms/alarms.service.js';

interface CleanValue {
  value: number;
  unit: string | null;
}

interface DeviceRow {
  id: number;
}

@Injectable()
export class LiveDataService {
  private readonly logger = new Logger(LiveDataService.name);

  private readonly HISTORY_INTERVAL = 60 * 1000;
  private readonly EMIT_INTERVAL = 1000;

  private readonly lastStoredMap = new Map<number, number>();
  private readonly lastEmitMap = new Map<number, number>();
  private readonly deviceCache = new Map<string, number>();

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly liveGateway: LiveGateway,
    private readonly alarmsService: AlarmsService,
  ) {}

  private sanitizeData(
    data: Record<string, unknown>,
  ): Record<string, CleanValue> {
    const cleanedData: Record<string, CleanValue> = {};

    for (const [tag, rawValue] of Object.entries(data)) {
      if (
        typeof rawValue !== 'object' ||
        rawValue === null ||
        !('value' in rawValue)
      ) {
        continue;
      }

      const item = rawValue as {
        value?: unknown;
        unit?: unknown;
      };

      if (
        item.value === null ||
        item.value === undefined ||
        item.value === ''
      ) {
        continue;
      }

      const numericValue = Number(item.value);

      if (!Number.isFinite(numericValue)) {
        continue;
      }

      cleanedData[tag] = {
        value: numericValue,
        unit:
          typeof item.unit === 'string'
            ? item.unit
            : null,
      };
    }

    return cleanedData;
  }

  private async getDeviceId(
    deviceName: string,
  ): Promise<number> {
    const cachedId = this.deviceCache.get(deviceName);

    if (cachedId !== undefined) {
      return cachedId;
    }

    const result = await this.databaseService.query<DeviceRow>(
      `SELECT id
       FROM devices
       WHERE name = $1
       LIMIT 1`,
      [deviceName],
    );

    const device = result.rows[0];

    if (!device) {
      throw new Error(`Device not found: ${deviceName}`);
    }

    this.deviceCache.set(deviceName, device.id);

    return device.id;
  }

    async ingestLiveData(
        eventId: string | null,
        deviceName: string,
        data: Record<string, unknown>,
        timestamp: string | null = null,
        ): Promise<void> {
        if (!deviceName || !data || typeof data !== 'object' || Array.isArray(data)) {
            throw new Error('Invalid live data payload');
        }

        const eventTime = timestamp ? new Date(timestamp) : new Date();

        if (Number.isNaN(eventTime.getTime())) {
            throw new Error('Invalid timestamp');
        }

        const cleanData = this.sanitizeData(data);

        if (Object.keys(cleanData).length === 0) {
            return;
        }

        const deviceId = await this.getDeviceId(deviceName);

        // 1. Evaluate alarms BEFORE updating device_latest.
        await this.alarmsService.evaluateAlarms(
            deviceId,
            deviceName,
            cleanData,
        );

        // 2. Update device health.
        await this.updateDeviceHealth(deviceId);

        // 3. Update latest telemetry values.
        await this.updateLatestValues(
            deviceId,
            cleanData,
            eventTime,
        );

        // 4. Emit real-time telemetry.
        this.emitLiveData(
            deviceId,
            deviceName,
            cleanData,
        );

        // 5. Store historical telemetry.
        await this.storeHistory(
            eventId,
            deviceId,
            cleanData,
            eventTime,
        );
    }

  private async updateDeviceHealth(
    deviceId: number,
  ): Promise<void> {
    try {
      await this.databaseService.query(
        `UPDATE devices
         SET last_seen = NOW()
         WHERE id = $1`,
        [deviceId],
      );

      await this.databaseService.query(
        `INSERT INTO device_health (
           device_id,
           status,
           last_seen,
           updated_at
         )
         VALUES ($1, 'ONLINE', NOW(), NOW())
         ON CONFLICT (device_id)
         DO UPDATE SET
           reconnect_count =
             CASE
               WHEN device_health.status <> 'ONLINE'
               THEN device_health.reconnect_count + 1
               ELSE device_health.reconnect_count
             END,
           status = 'ONLINE',
           last_seen = NOW(),
           updated_at = NOW()`,
        [deviceId],
      );
    } catch (error) {
      this.logger.error(
        `Device health update failed for ${deviceId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async updateLatestValues(
    deviceId: number,
    data: Record<string, CleanValue>,
    eventTime: Date,
  ): Promise<void> {
    for (const [tag, item] of Object.entries(data)) {
      await this.databaseService.query(
        `INSERT INTO device_latest (
           device_id,
           tag,
           value,
           unit,
           updated_at
         )
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (device_id, tag)
         DO UPDATE SET
           value = EXCLUDED.value,
           unit = EXCLUDED.unit,
           updated_at = EXCLUDED.updated_at`,
        [
          deviceId,
          tag,
          item.value,
          item.unit,
          eventTime,
        ],
      );
    }
  }

  private emitLiveData(
    deviceId: number,
    deviceName: string,
    data: Record<string, CleanValue>,
  ): void {
    const now = Date.now();
    const lastEmit = this.lastEmitMap.get(deviceId) ?? 0;

    if (now - lastEmit < this.EMIT_INTERVAL) {
      return;
    }

    this.lastEmitMap.set(deviceId, now);

    this.liveGateway.emitLiveData({
      deviceName,
      data,
      health: 'ONLINE',
    });
  }

  private async storeHistory(
    eventId: string | null,
    deviceId: number,
    data: Record<string, CleanValue>,
    eventTime: Date,
  ): Promise<void> {
    const now = Date.now();
    const lastStored = this.lastStoredMap.get(deviceId) ?? 0;

    if (now - lastStored < this.HISTORY_INTERVAL) {
      return;
    }

    for (const [tag, item] of Object.entries(data)) {
      await this.databaseService.query(
        `INSERT INTO device_values (
           event_id,
           device_id,
           tag,
           value,
           unit,
           created_at
         )
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (event_id, tag)
         DO NOTHING`,
        [
          eventId,
          deviceId,
          tag,
          item.value,
          item.unit,
          eventTime,
        ],
      );
    }

    this.lastStoredMap.set(deviceId, now);
  }
}