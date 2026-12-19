import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateResourceDto {
  @ApiProperty({ example: 'Portable Power Generator 50kW' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: 'Power generators' })
  @IsString()
  category!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  storageLocation?: string;

  @ApiProperty({ example: 12 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  availableQuantity!: number;

  @ApiPropertyOptional({ default: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  lowStockThreshold = 5;
}

export class UpdateResourceDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  storageLocation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  lowStockThreshold?: number;
}

export class AdjustStockDto {
  @ApiProperty({ example: -2 })
  @Type(() => Number)
  @IsInt()
  delta!: number;

  @ApiProperty({ example: 'Reserved for INC-1234' })
  @IsString()
  reason!: string;
}
