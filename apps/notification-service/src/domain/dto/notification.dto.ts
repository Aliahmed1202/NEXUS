import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationPriority } from '@nexus/shared-types';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({ example: 'user-123' })
  @IsString()
  recipientId!: string;

  @ApiProperty({ example: 'Critical Incident Alert' })
  @IsString()
  title!: string;

  @ApiProperty({ example: 'Substation fire reported in Sector 4.' })
  @IsString()
  message!: string;

  @ApiPropertyOptional({ default: 'INCIDENT' })
  @IsOptional()
  @IsString()
  category = 'INCIDENT';

  @ApiPropertyOptional({ enum: NotificationPriority, default: NotificationPriority.NORMAL })
  @IsOptional()
  @IsEnum(NotificationPriority)
  priority: NotificationPriority = NotificationPriority.NORMAL;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deduplicationKey?: string;
}

export class UpdatePreferencesDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  inAppEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  simulatedEmailEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  minimumPriority?: string;
}
