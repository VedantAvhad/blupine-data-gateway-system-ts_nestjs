
import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';

import { DatabaseService } from './database.service.js';
import { DATABASE_SCHEMA } from './database.schema.js';

@Injectable()
export class DatabaseInitializer implements OnApplicationBootstrap {
  private readonly logger = new Logger(DatabaseInitializer.name);

  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    this.logger.log('Initializing database schema...');

    try {
      await this.databaseService.transaction(async (client) => {
        await client.query(DATABASE_SCHEMA);
      });

      this.logger.log('Database schema initialized successfully');
    } catch (error) {
      this.logger.error(
        'Database schema initialization failed',
        error instanceof Error ? error.stack : String(error),
      );

      throw error;
    }
  }
}
