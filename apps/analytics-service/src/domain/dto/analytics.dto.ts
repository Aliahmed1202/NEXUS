import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GenerateReportDto {
  @ApiProperty({ example: 'DAILY_OPERATIONAL' })
  @IsString()
  reportType!: string;

  @ApiPropertyOptional({ example: 'Daily Crisis Operations Summary' })
  @IsOptional()
  @IsString()
  title?: string;
}
