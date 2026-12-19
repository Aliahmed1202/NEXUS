import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtUserPayload } from '@nexus/shared-types';
import { CurrentUser } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { GenerateReportDto } from '../dto/analytics.dto';
import { AnalyticsService } from '../services/analytics.service';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get operational KPI overview' })
  getOverview() {
    return this.analyticsService.getOverview();
  }

  @Get('incidents')
  @ApiOperation({ summary: 'Get incident analytics' })
  getIncidents() {
    return this.analyticsService.getIncidentMetrics();
  }

  @Get('response')
  @ApiOperation({ summary: 'Get response performance analytics' })
  getResponse() {
    return this.analyticsService.getResponseMetrics();
  }

  @Get('resources')
  @ApiOperation({ summary: 'Get resource utilization analytics' })
  getResources() {
    return this.analyticsService.getResourceMetrics();
  }

  @Get('telemetry')
  @ApiOperation({ summary: 'Get IoT telemetry analytics' })
  getTelemetry() {
    return this.analyticsService.getTelemetryMetrics();
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get 30-day operational trends' })
  getTrends() {
    return this.analyticsService.getTrends();
  }

  @Get('reports')
  @ApiOperation({ summary: 'List generated operational reports' })
  listReports() {
    return this.analyticsService.listReports();
  }

  @Post('reports/generate')
  @ApiOperation({ summary: 'Generate a new operational report from persisted metrics' })
  generateReport(@Body() dto: GenerateReportDto, @CurrentUser() user: JwtUserPayload) {
    return this.analyticsService.generateReport(dto, user?.sub);
  }

  @Get('reports/:id')
  @ApiOperation({ summary: 'Get a generated report by ID' })
  getReport(@Param('id') id: string) {
    return this.analyticsService.getReport(id);
  }
}
