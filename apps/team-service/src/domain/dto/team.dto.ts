import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TeamStatus, TeamType } from '@nexus/shared-types';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateTeamDto {
  @ApiProperty({ example: 'Alpha Fire Unit' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ enum: TeamType })
  @IsEnum(TeamType)
  type!: TeamType;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  capabilities?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  zoneId?: string;
}

export class UpdateTeamDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  zoneId?: string;
}

export class UpdateTeamStatusDto {
  @ApiProperty({ enum: TeamStatus })
  @IsEnum(TeamStatus)
  status!: TeamStatus;
}

export class UpdateTeamLocationDto {
  @ApiProperty({ example: 31.2357 })
  @Type(() => Number)
  @IsNumber()
  longitude!: number;

  @ApiProperty({ example: 30.0444 })
  @Type(() => Number)
  @IsNumber()
  latitude!: number;
}
