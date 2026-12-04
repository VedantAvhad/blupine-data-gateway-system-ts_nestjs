import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';

export enum AlarmType {
  HIGH = 'HIGH',
  LOW = 'LOW',
  SPIKE = 'SPIKE',
}

export class CreateAlarmRuleDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  deviceId!: number;

  @IsString()
  @IsNotEmpty()
  tag!: string;

  @IsEnum(AlarmType)
  alarmType!: AlarmType;

  @Type(() => Number)
  @IsNumber()
  threshold!: number;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}