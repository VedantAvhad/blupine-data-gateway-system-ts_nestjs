import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, IsPositive } from 'class-validator';

export class UpdateModelDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  name: string;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  makeId: number;
}