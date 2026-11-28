import { Transform, Type } from 'class-transformer';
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

export enum RegisterDataType {
  U16 = 'U16',
  S16 = 'S16',
  U32 = 'U32',
  S32 = 'S32',
}

export class CreateRegisterDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  modelId: number;

  @Type(() => Number)
  @IsNumber()
  address: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  function_code: number;

  @IsEnum(RegisterDataType)
  type: RegisterDataType;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  multiplier?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  display_name?: string;

  @IsOptional()
  @IsString()
  tag?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  is_bitwise?: boolean;

  @IsOptional()
  @IsString()
  description?: string;
}