import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtUserPayload, UserRole } from '@nexus/shared-types';
import { CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdjustStockDto, CreateResourceDto, UpdateResourceDto } from '../dto/resource.dto';
import { ResourceService } from '../services/resource.service';

@ApiTags('Resources')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('resources')
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.RESOURCE_MANAGER)
  @ApiOperation({ summary: 'Register a new emergency resource' })
  create(@Body() dto: CreateResourceDto) {
    return this.resourceService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all resources' })
  findAll() {
    return this.resourceService.findAll();
  }

  @Get('available')
  @ApiOperation({ summary: 'List resources with available stock > 0' })
  findAvailable() {
    return this.resourceService.findAvailable();
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'List low-stock resources' })
  findLowStock() {
    return this.resourceService.findLowStock();
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get resource inventory statistics' })
  getStatistics() {
    return this.resourceService.getStatistics();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get resource by ID' })
  findOne(@Param('id') id: string) {
    return this.resourceService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.RESOURCE_MANAGER)
  @ApiOperation({ summary: 'Update resource metadata' })
  update(@Param('id') id: string, @Body() dto: UpdateResourceDto) {
    return this.resourceService.update(id, dto);
  }

  @Post(':id/adjustments')
  @Roles(UserRole.SUPER_ADMIN, UserRole.RESOURCE_MANAGER)
  @ApiOperation({ summary: 'Atomically adjust resource stock quantity' })
  adjustStock(@Param('id') id: string, @Body() dto: AdjustStockDto, @CurrentUser() user: JwtUserPayload) {
    return this.resourceService.adjustStock(id, dto, user?.sub);
  }
}
