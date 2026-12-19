import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class IngestTelemetryDto {
  @ApiProperty({ example: 'DEV-12345678' })
  @IsString()
  deviceId!: string;

  @ApiProperty({ example: 'temperature' })
  @IsString()
  metric!: string;

  @ApiProperty({ example: 42.5 })
  @Type(() => Number)
  @IsNumber()
  value!: number;

  @ApiProperty({ example: 'C' })
  @IsString()
  unit!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  scenarioId?: string;
}
