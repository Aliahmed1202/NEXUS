import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUrl, Min } from 'class-validator';

export class CreateAllocationDto {
  @ApiProperty({ example: 'DSP-12345678' })
  @IsString()
  dispatchId!: string;

  @ApiProperty({ example: 'RES-12345678' })
  @IsString()
  resourceId!: string;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;

  @ApiPropertyOptional({ example: 'idem-key-001' })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}

export class DispatchWebhookDto {
  @ApiProperty({ example: 'allocation.approved' })
  @IsString()
  eventType!: string;

  @ApiProperty({ example: 'http://localhost:4301/dispatch/webhooks/allocation' })
  @IsUrl({ require_tld: false })
  targetUrl!: string;

  @ApiProperty({ example: { allocationId: 'ALC-12345678', status: 'APPROVED' } })
  payload!: Record<string, unknown>;
}
