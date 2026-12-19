import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeviceStatus, DeviceType } from '@nexus/shared-types';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class RegisterDeviceDto {
  @ApiProperty({ example: 'Sector-4 Smoke Detector' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ enum: DeviceType })
  @IsEnum(DeviceType)
  type!: DeviceType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

  @ApiPropertyOptional({ default: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  batteryLevel = 100;
}

export class UpdateDeviceDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;
}

export class UpdateDeviceStatusDto {
  @ApiProperty({ enum: DeviceStatus })
  @IsEnum(DeviceStatus)
  status!: DeviceStatus;
}

export class HeartbeatDto {
  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  batteryLevel?: number;
}
