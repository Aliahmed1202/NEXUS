import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CalculateRouteDto {
  @ApiProperty({ example: [31.2357, 30.0444] })
  @IsArray()
  @IsNumber({}, { each: true })
  origin!: [number, number];

  @ApiProperty({ example: [31.2657, 30.0644] })
  @IsArray()
  @IsNumber({}, { each: true })
  destination!: [number, number];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  avoidRestrictedZones?: boolean;
}

export class CreateRestrictionDto {
  @ApiProperty({ example: 'Sector 4 Bridge' })
  @IsString()
  roadName!: string;

  @ApiProperty({ example: 'Flooding simulation closure' })
  @IsString()
  reason!: string;
}
