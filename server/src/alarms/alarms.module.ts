import { Module } from '@nestjs/common';

import { AlarmsService } from './alarms.service.js';
import { WebsocketModule } from '../websocket/websocket.module.js';

@Module({
  imports: [WebsocketModule],
  providers: [AlarmsService],
  exports: [AlarmsService],
})
export class AlarmsModule {}