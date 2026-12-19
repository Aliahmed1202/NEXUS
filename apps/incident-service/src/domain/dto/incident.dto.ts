import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IncidentSeverity, IncidentStatus, IncidentType } from '@nexus/shared-types';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

class GeoPointDto {
  @ApiProperty({ example: 'Point' })
  @IsString()
  type!: 'Point';

  @ApiProperty({ example: [31.2357, 30.0444] })
  @IsArray()
  @IsNumber({}, { each: true })
  coordinates!: [number, number];
}

export class CreateIncidentDto {
  @ApiProperty({ example: 'Substation Transformer Overheat' })
  @IsString()
  @MinLength(3)
  title!: string;

  @ApiProperty({ example: 'Smoke and high temperature detected near Sector 4.' })
  @IsString()
  @MinLength(5)
  description!: string;

  @ApiProperty({ enum: IncidentType })
  @IsEnum(IncidentType)
  type!: IncidentType;

  @ApiProperty({ enum: IncidentSeverity })
  @IsEnum(IncidentSeverity)
  severity!: IncidentSeverity;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

  @ApiPropertyOptional({ type: GeoPointDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => GeoPointDto)
  coordinates?: GeoPointDto;

  @ApiPropertyOptional({ enum: ['MANUAL', 'SENSOR', 'SIMULATION'], default: 'MANUAL' })
  @IsOptional()
  @IsString()
  source?: 'MANUAL' | 'SENSOR' | 'SIMULATION';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceDeviceId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  scenarioId?: string;
}

export class UpdateIncidentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: IncidentSeverity })
  @IsOptional()
  @IsEnum(IncidentSeverity)
  severity?: IncidentSeverity;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assignedTeamId?: string;
}

export class UpdateIncidentStatusDto {
  @ApiProperty({ enum: IncidentStatus })
  @IsEnum(IncidentStatus)
  status!: IncidentStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class CreateIncidentNoteDto {
  @ApiProperty({ example: 'Dispatch team confirmed perimeter secured.' })
  @IsString()
  @MinLength(2)
  content!: string;
}

export class ListIncidentsQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({ enum: IncidentType })
  @IsOptional()
  @IsEnum(IncidentType)
  type?: IncidentType;

  @ApiPropertyOptional({ enum: IncidentSeverity })
  @IsOptional()
  @IsEnum(IncidentSeverity)
  severity?: IncidentSeverity;

  @ApiPropertyOptional({ enum: IncidentStatus })
  @IsOptional()
  @IsEnum(IncidentStatus)
  status?: IncidentStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  scenarioId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}

export class LongPollUpdatesQueryDto {
  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sinceVersion = 0;

  @ApiPropertyOptional({ default: 15000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1000)
  @Max(25000)
  timeoutMs = 15000;
}
