import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class IngestLiveDataDto {
  @IsString()
  @IsNotEmpty()
  deviceName!: string;

  @IsObject()
  data!: Record<string, unknown>;

  @IsOptional()
  @IsString()
  timestamp?: string;
}