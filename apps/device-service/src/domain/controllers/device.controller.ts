import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@nexus/shared-types';
import { Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { HeartbeatDto, RegisterDeviceDto, UpdateDeviceDto, UpdateDeviceStatusDto } from '../dto/device.dto';
import { DeviceService } from '../services/device.service';

@ApiTags('IoT Devices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('devices')
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR)
  @ApiOperation({ summary: 'Register a simulated IoT device' })
  register(@Body() dto: RegisterDeviceDto) {
    return this.deviceService.register(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all registered devices' })
  findAll() {
    return this.deviceService.findAll();
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get device fleet statistics' })
  getStatistics() {
    return this.deviceService.getStatistics();
  }

  @Get(':id/health')
  @ApiOperation({ summary: 'Get device health history' })
  getHealth(@Param('id') id: string) {
    return this.deviceService.getHealthHistory(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get device by ID' })
  findOne(@Param('id') id: string) {
    return this.deviceService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR)
  @ApiOperation({ summary: 'Update device configuration' })
  update(@Param('id') id: string, @Body() dto: UpdateDeviceDto) {
    return this.deviceService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR)
  @ApiOperation({ summary: 'Update device operational status' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateDeviceStatusDto) {
    return this.deviceService.updateStatus(id, dto.status);
  }

  @Post(':id/heartbeat')
  @ApiOperation({ summary: 'Record device heartbeat and battery level' })
  heartbeat(@Param('id') id: string, @Body() dto: HeartbeatDto) {
    return this.deviceService.recordHeartbeat(id, dto);
  }
}
