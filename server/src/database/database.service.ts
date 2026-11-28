import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import { Pool, types } from 'pg';

import type {
  PoolClient,
  QueryResult,
  QueryResultRow,
} from 'pg';

import type { EnvironmentVariables } from '../config/env.validation.js';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly pool: Pool;

  constructor(
    private readonly configService: ConfigService<EnvironmentVariables, true>,
  ) {
    // Preserve PostgreSQL DATE values as strings (OID 1082).
    types.setTypeParser(1082, (value) => value);

    this.pool = new Pool({
      user: this.configService.get('DB_USER'),
      host: this.configService.get('DB_HOST'),
      database: this.configService.get('DB_NAME'),
      password: this.configService.get('DB_PASS'),
      port: this.configService.get('DB_PORT'),

      max: this.configService.get('DB_POOL_MAX'),
      idleTimeoutMillis: this.configService.get('DB_IDLE_TIMEOUT'),
      connectionTimeoutMillis: this.configService.get(
        'DB_CONNECTION_TIMEOUT',
      ),
    });

    this.pool.on('error', (error) => {
      this.logger.error('Unexpected idle PostgreSQL client error', error.stack);
    });
  }

  async onModuleInit(): Promise<void> {
    await this.checkConnection();
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
    this.logger.log('PostgreSQL connection pool closed');
  }

  async checkConnection(): Promise<void> {
    try {
      await this.pool.query('SELECT 1');
      this.logger.log('PostgreSQL connection established');
    } catch (error) {
      this.logger.error('PostgreSQL connection failed');
      throw error;
    }
  }

    async query<R extends QueryResultRow = QueryResultRow>(
    sql: string,
    values?: unknown[],
    ): Promise<QueryResult<R>> {
    return this.pool.query<R>(sql, values as never[]);
    }

  async transaction<T>(
    callback: (client: PoolClient) => Promise<T>,
  ): Promise<T> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      const result = await callback(client);

      await client.query('COMMIT');

      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        this.logger.error(
          'Database transaction rollback failed',
          rollbackError instanceof Error ? rollbackError.stack : String(rollbackError),
        );
      }

      throw error;
    } finally {
      client.release();
    }
  }
}