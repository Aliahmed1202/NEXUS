import { Body, Controller, Get, Headers, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtUserPayload, UserRole } from '@nexus/shared-types';
import { CurrentUser, Public, Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AssignTeamDto, CreateDispatchDto, RequestSupportDto, UpdateDispatchStatusDto } from '../dto/dispatch.dto';
import { DispatchService } from '../services/dispatch.service';

@ApiTags('Dispatch')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dispatch')
export class DispatchController {
  constructor(private readonly dispatchService: DispatchService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR)
  @ApiOperation({ summary: 'Create a response dispatch request' })
  create(@Body() dto: CreateDispatchDto, @CurrentUser() user: JwtUserPayload) {
    return this.dispatchService.create(dto, user?.sub);
  }

  @Get()
  @ApiOperation({ summary: 'List dispatch requests (used by short polling)' })
  findAll() {
    return this.dispatchService.findAll();
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get dispatch statistics' })
  getStatistics() {
    return this.dispatchService.getStatistics();
  }

  @Public()
  @Post('webhooks/allocation')
  @ApiOperation({ summary: 'Receive HMAC-SHA256 signed allocation webhook from Allocation Service' })
  receiveAllocationWebhook(
    @Body() payload: Record<string, unknown>,
    @Headers('x-nexus-timestamp') timestamp = '',
    @Headers('x-nexus-signature') signature = '',
    @Headers('x-nexus-event') eventType = 'allocation.approved',
  ) {
    return this.dispatchService.verifyAndRecordAllocationWebhook(payload, timestamp, signature, eventType);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get dispatch request by ID' })
  findOne(@Param('id') id: string) {
    return this.dispatchService.findOne(id);
  }

  @Post(':id/assign')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR)
  @ApiOperation({ summary: 'Assign a response team to dispatch' })
  assign(@Param('id') id: string, @Body() dto: AssignTeamDto, @CurrentUser() user: JwtUserPayload) {
    return this.dispatchService.assignTeam(id, dto, user?.sub);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Update dispatch progress status' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateDispatchStatusDto, @CurrentUser() user: JwtUserPayload) {
    return this.dispatchService.updateStatus(id, dto, user?.sub);
  }

  @Post(':id/request-support')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Request additional support team' })
  requestSupport(@Param('id') id: string, @Body() dto: RequestSupportDto, @CurrentUser() user: JwtUserPayload) {
    return this.dispatchService.requestSupport(id, dto, user?.sub);
  }
}
