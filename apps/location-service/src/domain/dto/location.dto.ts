import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateLocationDto {
  @ApiProperty({ example: 'Central Power Substation' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: 'ZONE-01' })
  @IsString()
  zoneId!: string;

  @ApiProperty({ example: 31.2357 })
  @Type(() => Number)
  @IsNumber()
  longitude!: number;

  @ApiProperty({ example: 30.0444 })
  @Type(() => Number)
  @IsNumber()
  latitude!: number;

  @ApiPropertyOptional({ default: 0.3 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  riskWeight = 0.3;
}

export class NearbyQueryDto {
  @ApiProperty({ example: 31.2357 })
  @Type(() => Number)
  @IsNumber()
  lng!: number;

  @ApiProperty({ example: 30.0444 })
  @Type(() => Number)
  @IsNumber()
  lat!: number;

  @ApiPropertyOptional({ default: 5000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(50)
  radiusMeters = 5000;
}
