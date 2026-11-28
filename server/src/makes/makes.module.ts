
import { Module } from '@nestjs/common';

import { MakesController } from './makes.controller.js';
import { MakesService } from './makes.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [MakesController],
  providers: [MakesService],
  exports: [MakesService],
})
export class MakesModule {}