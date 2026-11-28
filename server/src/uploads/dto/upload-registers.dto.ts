import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class UploadRegistersDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  modelId: number;
}