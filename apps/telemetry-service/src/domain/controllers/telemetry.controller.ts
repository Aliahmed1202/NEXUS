import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { IngestTelemetryDto } from '../dto/telemetry.dto';
import { TelemetryService } from '../services/telemetry.service';

@ApiTags('Telemetry')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('telemetry')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post('readings')
  @ApiOperation({ summary: 'Ingest sensor telemetry reading and evaluate anomaly thresholds' })
  ingest(@Body() dto: IngestTelemetryDto) {
    return this.telemetryService.ingest(dto);
  }

  @Get('latest')
  @ApiOperation({ summary: 'Get latest telemetry readings' })
  getLatest() {
    return this.telemetryService.getLatest();
  }

  @Get('aggregates')
  @ApiOperation({ summary: 'Get telemetry interval aggregates' })
  getAggregates() {
    return this.telemetryService.getAggregates();
  }

  @Get('anomalies')
  @ApiOperation({ summary: 'Get detected anomaly events' })
  getAnomalies() {
    return this.telemetryService.getAnomalies();
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get telemetry ingestion statistics' })
  getStatistics() {
    return this.telemetryService.getStatistics();
  }

  @Get('device/:deviceId')
  @ApiOperation({ summary: 'Get readings for a specific device' })
  getByDevice(@Param('deviceId') deviceId: string) {
    return this.telemetryService.getByDevice(deviceId);
  }
}
