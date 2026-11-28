
import { Controller, Get, UseGuards } from '@nestjs/common';

import { TreeService } from './tree.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('tree')
@UseGuards(JwtAuthGuard)
export class TreeController {
  constructor(private readonly treeService: TreeService) {}

  @Get()
  async getTree() {
    const data = await this.treeService.getFullTree();

    return {
      success: true,
      message: 'Tree fetched',
      data,
    };
  }
}
