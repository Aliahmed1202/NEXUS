import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DispatchStatus, IncidentSeverity } from '@nexus/shared-types';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateDispatchDto {
  @ApiProperty({ example: 'INC-12345678' })
  @IsString()
  incidentId!: string;

  @ApiProperty({ enum: IncidentSeverity })
  @IsEnum(IncidentSeverity)
  priority!: IncidentSeverity;
}

export class AssignTeamDto {
  @ApiProperty({ example: 'TEAM-01' })
  @IsString()
  teamId!: string;
}

export class UpdateDispatchStatusDto {
  @ApiProperty({ enum: DispatchStatus })
  @IsEnum(DispatchStatus)
  status!: DispatchStatus;
}

export class RequestSupportDto {
  @ApiProperty({ example: 'TEAM-02' })
  @IsString()
  teamId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
