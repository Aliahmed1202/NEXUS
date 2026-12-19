import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AllocationStatus, JwtUserPayload, UserRole } from '@nexus/shared-types';
import { CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateAllocationDto, DispatchWebhookDto } from '../dto/allocation.dto';
import { AllocationService } from '../services/allocation.service';

@ApiTags('Allocations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('allocations')
export class AllocationController {
  constructor(private readonly allocationService: AllocationService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR, UserRole.RESOURCE_MANAGER)
  @ApiOperation({ summary: 'Create an idempotent resource allocation reservation' })
  create(@Body() dto: CreateAllocationDto, @CurrentUser() user: JwtUserPayload) {
    return this.allocationService.create(dto, user?.sub);
  }

  @Get()
  @ApiOperation({ summary: 'List resource allocations' })
  findAll() {
    return this.allocationService.findAll();
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get allocation statistics' })
  getStatistics() {
    return this.allocationService.getStatistics();
  }

  @Get('webhooks/deliveries')
  @ApiOperation({ summary: 'Inspect signed webhook delivery attempts (sensitive fields redacted)' })
  getWebhookDeliveries() {
    return this.allocationService.getWebhookDeliveries();
  }

  @Post('webhooks/dispatch')
  @Roles(UserRole.SUPER_ADMIN, UserRole.RESOURCE_MANAGER)
  @ApiOperation({ summary: 'Send HMAC-signed webhook notification to Dispatch Service' })
  dispatchWebhook(@Body() dto: DispatchWebhookDto) {
    return this.allocationService.dispatchWebhook(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get allocation by ID' })
  findOne(@Param('id') id: string) {
    return this.allocationService.findOne(id);
  }

  @Post(':id/approve')
  @Roles(UserRole.SUPER_ADMIN, UserRole.RESOURCE_MANAGER)
  @ApiOperation({ summary: 'Approve reserved allocation' })
  approve(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.allocationService.transition(
      id,
      AllocationStatus.APPROVED,
      [AllocationStatus.REQUESTED, AllocationStatus.RESERVED],
      user?.sub,
    );
  }

  @Post(':id/reject')
  @Roles(UserRole.SUPER_ADMIN, UserRole.RESOURCE_MANAGER)
  @ApiOperation({ summary: 'Reject allocation' })
  reject(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.allocationService.transition(
      id,
      AllocationStatus.REJECTED,
      [AllocationStatus.REQUESTED, AllocationStatus.RESERVED],
      user?.sub,
    );
  }

  @Post(':id/deploy')
  @Roles(UserRole.SUPER_ADMIN, UserRole.RESOURCE_MANAGER, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Mark approved allocation as deployed' })
  deploy(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.allocationService.transition(
      id,
      AllocationStatus.DEPLOYED,
      [AllocationStatus.APPROVED],
      user?.sub,
    );
  }

  @Post(':id/return')
  @Roles(UserRole.SUPER_ADMIN, UserRole.RESOURCE_MANAGER, UserRole.RESPONSE_TEAM_LEADER)
  @ApiOperation({ summary: 'Mark deployed allocation as returned' })
  markReturned(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.allocationService.transition(
      id,
      AllocationStatus.RETURNED,
      [AllocationStatus.DEPLOYED],
      user?.sub,
    );
  }
}
