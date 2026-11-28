
import { Module } from '@nestjs/common';

import { PlantsController } from './plants.controller.js';
import { PlantsService } from './plants.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [PlantsController],
  providers: [PlantsService],
})
export class PlantsModule {}