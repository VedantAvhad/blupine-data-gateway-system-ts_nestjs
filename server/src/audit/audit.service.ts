import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { AuditQueryDto } from './dto/audit-query.dto.js';

export interface CreateAuditLogDto {
  userId?: number | null;
  action: string;
  entityType: string;
  entityId?: string | number | null;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class AuditService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  async createLog(data: CreateAuditLogDto) {
    const result = await this.databaseService.query(
      `
        INSERT INTO audit_logs (
          user_id,
          action,
          entity_type,
          entity_id,
          old_values,
          new_values,
          ip_address,
          user_agent
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `,
      [
        data.userId ?? null,
        data.action,
        data.entityType,
        data.entityId == null ? null : String(data.entityId),
        data.oldValues ?? null,
        data.newValues ?? null,
        data.ipAddress ?? null,
        data.userAgent ?? null,
      ],
    );

    return result.rows[0];
  }

  async getLogs(query: AuditQueryDto) {
    const {
        page = 1,
        limit = 20,
        action,
        entityType,
        entityId,
        userId,
        from,
        to,
    } = query;

    if (from && to && new Date(from) > new Date(to)) {
        throw new BadRequestException(
        'From date cannot be later than to date',
        );
    }

    const conditions: string[] = [];
    const values: unknown[] = [];

    const addCondition = (condition: string, value: unknown) => {
        values.push(value);
        conditions.push(condition.replace('?', `$${values.length}`));
    };

    if (action) {
        addCondition('a.action = ?', action);
    }

    if (entityType) {
        addCondition('a.entity_type = ?', entityType);
    }

    if (entityId) {
        addCondition('a.entity_id = ?', entityId);
    }

    if (userId) {
        addCondition('a.user_id = ?', userId);
    }

    if (from) {
        addCondition('a.created_at >= ?::timestamptz', from);
    }

    if (to) {
        addCondition('a.created_at <= ?::timestamptz', to);
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

    const countResult = await this.databaseService.query(
        `SELECT COUNT(*) FROM audit_logs a ${whereClause}`,
        values,
    );

    const total = Number(countResult.rows[0].count);
    const offset = (page - 1) * limit;

    const dataValues = [...values, limit, offset];

    const result = await this.databaseService.query(
        `
        SELECT
            a.id,
            a.user_id,
            u.username,
            a.action,
            a.entity_type,
            a.entity_id,
            a.old_values,
            a.new_values,
            a.ip_address,
            a.user_agent,
            a.created_at
        FROM audit_logs a
        LEFT JOIN users u ON u.id = a.user_id
        ${whereClause}
        ORDER BY a.created_at DESC
        LIMIT $${values.length + 1}
        OFFSET $${values.length + 2}
        `,
        dataValues,
    );

    return {
        data: result.rows,
        pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        },
    };
  }
}