import { Module } from '@nestjs/common';

import { AlarmsController } from './alarms.controller.js';
import { AlarmsService } from './alarms.service.js';
import { WebsocketModule } from '../websocket/websocket.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { DatabaseModule } from '../database/database.module.js';

@Module({
  imports: [DatabaseModule,WebsocketModule, AuditModule],
  controllers: [AlarmsController],
  providers: [AlarmsService],
  exports: [AlarmsService],
})
export class AlarmsModule {}