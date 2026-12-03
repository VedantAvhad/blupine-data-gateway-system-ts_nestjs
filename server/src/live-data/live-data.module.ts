import { Module } from '@nestjs/common';

import { LiveDataController } from './live-data.controller.js';
import { LiveDataService } from './live-data.service.js';

import { WebsocketModule } from '../websocket/websocket.module.js';
import { AlarmsModule } from '../alarms/alarms.module.js';

@Module({
  imports: [WebsocketModule, AlarmsModule],
  controllers: [LiveDataController],
  providers: [LiveDataService],
  exports: [LiveDataService],
})
export class LiveDataModule {}