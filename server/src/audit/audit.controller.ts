import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AuditService } from './audit.service.js';
import { AuditQueryDto } from './dto/audit-query.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AuditController {
  constructor(
    private readonly auditService: AuditService,
  ) {}

  @Get()
  async getLogs(@Query() query: AuditQueryDto) {
    return {
      success: true,
      ...(await this.auditService.getLogs(query)),
    };
  }
}