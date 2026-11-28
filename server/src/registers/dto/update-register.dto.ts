import { OmitType } from '@nestjs/mapped-types';
import { CreateRegisterDto } from './create-register.dto.js';

export class UpdateRegisterDto extends OmitType(
  CreateRegisterDto,
  ['modelId'] as const,
) {}