import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import {
  FileInterceptor,
} from '@nestjs/platform-express';

import { memoryStorage } from 'multer';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { UploadRegistersDto } from './dto/upload-registers.dto.js';
import { UploadsService } from './uploads.service.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const excelMimeTypes = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
];

@Controller('upload')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
  ) {}

  @Post('registers')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: MAX_FILE_SIZE,
      },
      fileFilter: (req, file, callback) => {
        if (!excelMimeTypes.includes(file.mimetype)) {
          return callback(
            new BadRequestException('Only Excel files allowed'),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  async uploadRegisters(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: UploadRegistersDto,
  ) {
    if (!file) {
      throw new BadRequestException('File required');
    }

    const result = await this.uploadsService.processExcel(
      file.buffer,
      dto.modelId,
    );

    return result;
  }
}