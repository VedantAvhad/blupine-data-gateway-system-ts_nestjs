
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { validateEnvironment } from './config/env.validation.js';
import { DatabaseModule } from './database/database.module.js';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { PlantsModule } from './plants/plants.module.js';
import { DeviceTypesModule } from './device-types/device-types.module.js';
import { MakesModule } from './makes/makes.module.js';
import { ModelsModule } from './models/models.module.js';
import { DevicesModule } from './devices/devices.module.js';
import { RegistersModule } from './registers/registers.module.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { TreeModule } from './tree/tree.module.js';
import { PollerModule } from './poller/poller.module.js';
import { WebsocketModule } from './websocket/websocket.module.js';
import { LiveDataModule } from './live-data/live-data.module.js';
import { AlarmsModule } from './alarms/alarms.module.js';
import { AnalyticsModule } from './analytics/analytics.module.js';
import { AuditModule } from './audit/audit.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerModule } from './schedular/scheduler.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnvironment,
    }),

    ScheduleModule.forRoot(),
    DatabaseModule,
    AuthModule,
    UsersModule,
    PlantsModule,
    DeviceTypesModule,
    MakesModule,
    ModelsModule,
    DevicesModule,
    RegistersModule,
    UploadsModule,
    TreeModule,
    PollerModule,
    WebsocketModule,
    LiveDataModule,
    AlarmsModule,
    AnalyticsModule,
    AuditModule,
    ScheduleModule.forRoot(),
    SchedulerModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}
