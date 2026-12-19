import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@nexus/shared-types';
import { Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateTeamDto, UpdateTeamDto, UpdateTeamLocationDto, UpdateTeamStatusDto } from '../dto/team.dto';
import { TeamService } from '../services/team.service';

@ApiTags('Response Teams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR)
  @ApiOperation({ summary: 'Register a new response team' })
  create(@Body() dto: CreateTeamDto) {
    return this.teamService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all response teams' })
  findAll() {
    return this.teamService.findAll();
  }

  @Get('available')
  @ApiOperation({ summary: 'List currently available response teams' })
  findAvailable() {
    return this.teamService.findAvailable();
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Get team status history' })
  getHistory(@Param('id') id: string) {
    return this.teamService.getHistory(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get response team by ID' })
  findOne(@Param('id') id: string) {
    return this.teamService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Update response team details' })
  update(@Param('id') id: string, @Body() dto: UpdateTeamDto) {
    return this.teamService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Update response team availability status' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateTeamStatusDto) {
    return this.teamService.updateStatus(id, dto.status);
  }

  @Patch(':id/location')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Update simulated response team GPS coordinates' })
  updateLocation(@Param('id') id: string, @Body() dto: UpdateTeamLocationDto) {
    return this.teamService.updateLocation(id, dto);
  }
}
