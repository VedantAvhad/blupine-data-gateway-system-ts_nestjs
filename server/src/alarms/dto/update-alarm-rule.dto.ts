import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsInt,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { AlarmType } from './create-alarm-rule.dto.js';

export class UpdateAlarmRuleDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  deviceId?: number;

  @IsOptional()
  @IsString()
  tag?: string;

  @IsOptional()
  @IsEnum(AlarmType)
  alarmType?: AlarmType;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  threshold?: number;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}