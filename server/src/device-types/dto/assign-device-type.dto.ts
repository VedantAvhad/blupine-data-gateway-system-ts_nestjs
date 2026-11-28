
import { Type } from 'class-transformer';
import {
  IsInt,
  IsPositive,
} from 'class-validator';

export class AssignDeviceTypeDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  plantId!: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  deviceTypeId!: number;
}
