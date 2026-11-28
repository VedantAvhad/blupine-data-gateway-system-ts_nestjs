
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

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnvironment,
    }),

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
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}
