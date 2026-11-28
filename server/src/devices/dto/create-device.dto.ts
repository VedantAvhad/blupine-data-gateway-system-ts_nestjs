import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsIP,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateDeviceDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  name: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  modelId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  plantId: number;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsIP('4')
  ip: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  port = 502;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(255)
  slaveId: number;

  @Transform(({ value }) => value || 'MODBUS_TCP')
  @IsString()
  @IsNotEmpty()
  protocol = 'MODBUS_TCP';
}