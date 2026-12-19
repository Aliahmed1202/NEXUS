import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtUserPayload, UserRole } from '@nexus/shared-types';
import { CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  CreateIncidentDto,
  CreateIncidentNoteDto,
  ListIncidentsQueryDto,
  LongPollUpdatesQueryDto,
  UpdateIncidentDto,
  UpdateIncidentStatusDto,
} from '../dto/incident.dto';
import { IncidentService } from '../services/incident.service';

@ApiTags('Incidents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('incidents')
export class IncidentController {
  constructor(private readonly incidentService: IncidentService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.INCIDENT_ANALYST)
  @ApiOperation({ summary: 'Create a new incident' })
  create(@Body() dto: CreateIncidentDto, @CurrentUser() user: JwtUserPayload) {
    return this.incidentService.create(dto, user?.sub);
  }

  @Get()
  @ApiOperation({ summary: 'List and filter incidents' })
  findAll(@Query() query: ListIncidentsQueryDto) {
    return this.incidentService.findAll(query);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get incident statistics' })
  getStatistics() {
    return this.incidentService.getStatistics();
  }

  @Get(':id/updates')
  @ApiOperation({ summary: 'HTTP Long Polling endpoint for incident version updates' })
  waitForUpdates(@Param('id') id: string, @Query() query: LongPollUpdatesQueryDto) {
    return this.incidentService.waitForUpdates(id, query.sinceVersion, query.timeoutMs);
  }

  @Get(':id/timeline')
  @ApiOperation({ summary: 'Get incident audit timeline' })
  getTimeline(@Param('id') id: string) {
    return this.incidentService.getTimeline(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get incident by ID' })
  findOne(@Param('id') id: string) {
    return this.incidentService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.INCIDENT_ANALYST)
  @ApiOperation({ summary: 'Update incident metadata' })
  update(@Param('id') id: string, @Body() dto: UpdateIncidentDto, @CurrentUser() user: JwtUserPayload) {
    return this.incidentService.update(id, dto, user?.sub);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Transition incident status' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateIncidentStatusDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.incidentService.updateStatus(id, dto, user?.sub);
  }

  @Post(':id/notes')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.INCIDENT_ANALYST, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Attach an operational note to an incident' })
  addNote(@Param('id') id: string, @Body() dto: CreateIncidentNoteDto, @CurrentUser() user: JwtUserPayload) {
    return this.incidentService.addNote(id, dto, user?.sub);
  }
}
