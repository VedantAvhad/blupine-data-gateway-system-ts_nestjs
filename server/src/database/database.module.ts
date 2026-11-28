
import { Global, Module } from '@nestjs/common';

import { DatabaseService } from './database.service.js';
import { DatabaseInitializer } from './database.initializer.js';

@Global()
@Module({
  providers: [
    DatabaseService,
    DatabaseInitializer,
  ],
  exports: [
    DatabaseService,
  ],
})
export class DatabaseModule {}
