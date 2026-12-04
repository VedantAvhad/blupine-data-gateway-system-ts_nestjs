import { Module } from '@nestjs/common';

import { AlarmsController } from './alarms.controller.js';
import { AlarmsService } from './alarms.service.js';
import { WebsocketModule } from '../websocket/websocket.module.js';

@Module({
  imports: [WebsocketModule],
  controllers: [AlarmsController],
  providers: [AlarmsService],
  exports: [AlarmsService],
})
export class AlarmsModule {}