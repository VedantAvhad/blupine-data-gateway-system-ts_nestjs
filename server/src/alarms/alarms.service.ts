import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { LiveGateway } from '../websocket/live.gateway.js';
import { AuditService } from '../audit/audit.service.js';

import { CreateAlarmRuleDto } from './dto/create-alarm-rule.dto.js';
import { UpdateAlarmRuleDto } from './dto/update-alarm-rule.dto.js';

interface AlarmRule {
  id: number;
  device_id: number;
  tag: string;
  alarm_type: 'HIGH' | 'LOW' | 'SPIKE';
  threshold: number;
}

interface ActiveAlarm {
  id: number;
  alarm_history_id: number;
}

interface PreviousValue {
  value: number;
}

interface AlarmHistory {
  id: number;
  device_id: number;
  tag: string;
  value: number;
  alarm_type: string;
  message: string;
  status: string;
  created_at: Date;
}

interface TelemetryValue {
  value: number;
  unit: string | null;
}

@Injectable()
export class AlarmsService {
  private readonly logger = new Logger(AlarmsService.name);

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly liveGateway: LiveGateway,
    private readonly auditService: AuditService,
  ) {}

  async evaluateAlarms(
    deviceId: number,
    deviceName: string,
    data: Record<string, TelemetryValue>,
  ): Promise<void> {
    try {
      const rulesResult =
        await this.databaseService.query<AlarmRule>(
          `SELECT id, device_id, tag, alarm_type, threshold
           FROM alarm_rules
           WHERE device_id = $1
             AND enabled = TRUE`,
          [deviceId],
        );

      for (const rule of rulesResult.rows) {
        const incomingValue = data[rule.tag];

        if (!incomingValue) {
          continue;
        }

        const value = incomingValue.value;
        let triggered = false;

        switch (rule.alarm_type) {
          case 'HIGH':
            triggered = value > Number(rule.threshold);
            break;

          case 'LOW':
            triggered = value < Number(rule.threshold);
            break;

          case 'SPIKE':
            triggered = await this.isSpike(
              deviceId,
              rule.tag,
              value,
              Number(rule.threshold),
            );
            break;
        }

        const activeResult =
          await this.databaseService.query<ActiveAlarm>(
            `SELECT id, alarm_history_id
             FROM active_alarms
             WHERE device_id = $1
               AND tag = $2
               AND alarm_type = $3
             LIMIT 1`,
            [deviceId, rule.tag, rule.alarm_type],
          );

        const activeAlarm = activeResult.rows[0];

        if (triggered && !activeAlarm) {
          await this.createAlarm(
            deviceId,
            deviceName,
            rule,
            value,
          );
        } else if (!triggered && activeAlarm) {
          await this.clearAlarm(activeAlarm);
        }
      }
    } catch (error) {
      // Match the existing Express behavior:
      // alarm failures should not interrupt telemetry ingestion.
      this.logger.error(
        `Alarm evaluation failed for ${deviceName}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async isSpike(
    deviceId: number,
    tag: string,
    currentValue: number,
    threshold: number,
  ): Promise<boolean> {
    const result =
      await this.databaseService.query<PreviousValue>(
        `SELECT value
         FROM device_latest
         WHERE device_id = $1
           AND tag = $2
         LIMIT 1`,
        [deviceId, tag],
      );

    const previousValue = result.rows[0];

    if (!previousValue) {
      return false;
    }

    return Math.abs(
      currentValue - Number(previousValue.value),
    ) > threshold;
  }

  private async createAlarm(
    deviceId: number,
    deviceName: string,
    rule: AlarmRule,
    value: number,
  ): Promise<void> {
    const message = `${rule.tag} ${rule.alarm_type} alarm`;

    const historyResult =
      await this.databaseService.query<AlarmHistory>(
        `INSERT INTO alarm_history (
           device_id,
           tag,
           value,
           alarm_type,
           message,
           status,
           created_at
         )
         VALUES ($1, $2, $3, $4, $5, 'ACTIVE', NOW())
         RETURNING *`,
        [
          deviceId,
          rule.tag,
          value,
          rule.alarm_type,
          message,
        ],
      );

    const history = historyResult.rows[0];

    if (!history) {
      throw new Error('Failed to create alarm history');
    }

    await this.databaseService.query(
      `INSERT INTO active_alarms (
         device_id,
         tag,
         alarm_type,
         alarm_history_id
       )
       VALUES ($1, $2, $3, $4)`,
      [
        deviceId,
        rule.tag,
        rule.alarm_type,
        history.id,
      ],
    );

    this.liveGateway.emitAlarm({
      deviceName,
      ...history,
    });
  }

  private async clearAlarm(
    activeAlarm: ActiveAlarm,
  ): Promise<void> {
    await this.databaseService.query(
      `UPDATE alarm_history
       SET status = 'CLEARED',
           cleared_at = NOW()
       WHERE id = $1`,
      [activeAlarm.alarm_history_id],
    );

    await this.databaseService.query(
      `DELETE FROM active_alarms
       WHERE id = $1`,
      [activeAlarm.id],
    );
  }
    async createRule(dto: CreateAlarmRuleDto, userId: number) {
    try {
      const result = await this.databaseService.query(
        `INSERT INTO alarm_rules (
           device_id,
           tag,
           alarm_type,
           threshold,
           enabled
         )
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
          dto.deviceId,
          dto.tag,
          dto.alarmType,
          dto.threshold,
          dto.enabled ?? true,
        ],
      );

      const createdRule = result.rows[0];

      await this.auditService.createLog({
        userId,
        action: 'CREATE_ALARM_RULE',
        entityType: 'ALARM_RULE',
        entityId: createdRule.id,
        newValues: createdRule,
      });

      return createdRule;
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException(
          'Alarm rule already exists for this device, tag and type',
        );
      }

      if (error.code === '23503') {
        throw new ConflictException('Invalid device ID');
      }

      throw error;
    }
  }

  async getRules(deviceId: number) {
    const result = await this.databaseService.query(
      `SELECT *
       FROM alarm_rules
       WHERE device_id = $1
       ORDER BY id`,
      [deviceId],
    );

    return result.rows;
  }

  async updateRule(id: number, dto: UpdateAlarmRuleDto, userId: number) {
    const fields: string[] = [];
    const values: unknown[] = [];

    const updates = [
      ['deviceId', 'device_id'],
      ['tag', 'tag'],
      ['alarmType', 'alarm_type'],
      ['threshold', 'threshold'],
      ['enabled', 'enabled'],
    ] as const;

    for (const [property, column] of updates) {
      const value = dto[property];

      if (value !== undefined) {
        values.push(value);
        fields.push(`${column} = $${values.length}`);
      }
    }

    if (fields.length === 0) {
      throw new BadRequestException(
        'At least one field must be provided',
      );
    }

    values.push(id);

    const oldResult = await this.databaseService.query(
      `SELECT *
      FROM alarm_rules
      WHERE id = $1`,
      [id],
    );

    const oldRule = oldResult.rows[0];

    if (!oldRule) {
      throw new NotFoundException('Alarm rule not found');
    }

    try {
      const result = await this.databaseService.query(
        `UPDATE alarm_rules
         SET ${fields.join(', ')}
         WHERE id = $${values.length}
         RETURNING *`,
        values,
      );

      if (!result.rows[0]) {
        throw new NotFoundException('Alarm rule not found');
      }

      const updatedRule = result.rows[0];

      await this.auditService.createLog({
        userId,
        action: 'UPDATE_ALARM_RULE',
        entityType: 'ALARM_RULE',
        entityId: id,
        oldValues: oldRule,
        newValues: updatedRule,
      });

      return updatedRule;
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException(
          'Alarm rule already exists for this device, tag and type',
        );
      }

      if (error.code === '23503') {
        throw new ConflictException('Invalid device ID');
      }

      throw error;
    }
  }

  async deleteRule(id: number, userId: number) {
    const result = await this.databaseService.query(
      `DELETE FROM alarm_rules
      WHERE id = $1
      RETURNING *`,
      [id],
    );

    const deletedRule = result.rows[0];

    if (!deletedRule) {
      throw new NotFoundException('Alarm rule not found');
    }

    await this.auditService.createLog({
      userId,
      action: 'DELETE_ALARM_RULE',
      entityType: 'ALARM_RULE',
      entityId: id,
      oldValues: deletedRule,
    });

    return { id: deletedRule.id };
  }

  async getActiveAlarms() {
    const result = await this.databaseService.query(
      `SELECT
        aa.id,
        aa.device_id,
        d.name AS device_name,
        aa.tag,
        aa.alarm_type,
        aa.created_at,
        ah.value,
        ah.message,
        ah.status,
        ah.acknowledged,
        ah.acknowledged_by,
        ah.acknowledged_at
      FROM active_alarms aa
      JOIN devices d ON d.id = aa.device_id
      JOIN alarm_history ah
        ON ah.id = aa.alarm_history_id
      ORDER BY aa.created_at DESC`,
    );

    return result.rows;
  }

  async getAlarmHistory() {
    const result = await this.databaseService.query(
      `SELECT
        ah.id,
        ah.device_id,
        d.name AS device_name,
        ah.tag,
        ah.value,
        ah.alarm_type,
        ah.message,
        ah.status,
        ah.acknowledged,
        ah.acknowledged_by,
        ah.acknowledged_at,
        ah.created_at,
        ah.cleared_at
      FROM alarm_history ah
      JOIN devices d ON d.id = ah.device_id
      ORDER BY ah.created_at DESC`,
    );

    return result.rows;
  }

  async acknowledgeAlarm(
    id: number,
    userId: number,
  ) {
    const result = await this.databaseService.query(
      `UPDATE alarm_history
      SET acknowledged = TRUE,
          acknowledged_by = $2,
          acknowledged_at = NOW()
      WHERE id = $1
      RETURNING *`,
      [id, userId],
    );

    if (!result.rows[0]) {
      throw new NotFoundException('Alarm history record not found');
    }

    return result.rows[0];
  }
}