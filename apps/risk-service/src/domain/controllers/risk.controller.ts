import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtUserPayload, UserRole } from '@nexus/shared-types';
import { CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AssessRiskDto, UpdateRiskRuleDto } from '../dto/risk.dto';
import { RiskService } from '../services/risk.service';

@ApiTags('Risk Assessment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('risks')
export class RiskController {
  constructor(private readonly riskService: RiskService) {}

  @Post('assess')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.INCIDENT_ANALYST)
  @ApiOperation({ summary: 'Calculate explainable risk assessment for an incident' })
  assess(@Body() dto: AssessRiskDto, @CurrentUser() user: JwtUserPayload) {
    return this.riskService.assess(dto, user?.sub);
  }

  @Get()
  @ApiOperation({ summary: 'List recent risk assessments' })
  findAll() {
    return this.riskService.findAll();
  }

  @Get('rules')
  @ApiOperation({ summary: 'Get configurable risk rules' })
  getRules() {
    return this.riskService.getRules();
  }

  @Patch('rules/:id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.INCIDENT_ANALYST)
  @ApiOperation({ summary: 'Update a risk rule weight or status' })
  updateRule(@Param('id') id: string, @Body() dto: UpdateRiskRuleDto) {
    return this.riskService.updateRule(id, dto);
  }

  @Get('incident/:incidentId')
  @ApiOperation({ summary: 'Get risk assessments for an incident' })
  findByIncident(@Param('incidentId') incidentId: string) {
    return this.riskService.findByIncident(incidentId);
  }

  @Get('history/:incidentId')
  @ApiOperation({ summary: 'Get risk score history for an incident' })
  getHistory(@Param('incidentId') incidentId: string) {
    return this.riskService.getHistory(incidentId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get risk assessment by ID' })
  findOne(@Param('id') id: string) {
    return this.riskService.findOne(id);
  }
}
