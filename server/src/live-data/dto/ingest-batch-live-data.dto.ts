import {
  ArrayMaxSize,
  IsArray,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class LiveDataPayloadDto {
  @IsString()
  @IsNotEmpty()
  deviceName!: string;

  @IsObject()
  data!: Record<string, unknown>;

  @IsString()
  @IsNotEmpty()
  event_id!: string;

  @IsOptional()
  @IsString()
  timestamp?: string;
}

export class IngestBatchLiveDataDto {
  @IsArray()
  @ArrayMaxSize(1000)
  @ValidateNested({ each: true })
  @Type(() => LiveDataPayloadDto)
  payloads!: LiveDataPayloadDto[];
}