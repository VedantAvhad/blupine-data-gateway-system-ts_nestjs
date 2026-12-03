
import { IsOptional, IsString, MinLength } from 'class-validator';

export class PollerHeartbeatDto {
  @IsString()
  @MinLength(1)
  pollerName!: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  lastError?: string | null;
}
