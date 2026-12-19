import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@nexus/shared-types';
import { Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CalculateRouteDto, CreateRestrictionDto } from '../dto/route.dto';
import { RouteService } from '../services/route.service';

@ApiTags('Route Planning')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('routes')
export class RouteController {
  constructor(private readonly routeService: RouteService) {}

  @Post('calculate')
  @ApiOperation({ summary: 'Calculate deterministic simulated route and ETA' })
  calculate(@Body() dto: CalculateRouteDto) {
    return this.routeService.calculate(dto);
  }

  @Post('alternatives')
  @ApiOperation({ summary: 'Calculate primary and alternative simulated routes' })
  calculateAlternatives(@Body() dto: CalculateRouteDto) {
    return this.routeService.calculateAlternatives(dto);
  }

  @Get('restrictions')
  @ApiOperation({ summary: 'List simulated road restrictions' })
  getRestrictions() {
    return this.routeService.getRestrictions();
  }

  @Post('restrictions')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR)
  @ApiOperation({ summary: 'Create a simulated road restriction' })
  createRestriction(@Body() dto: CreateRestrictionDto) {
    return this.routeService.createRestriction(dto);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get route planning statistics' })
  getStatistics() {
    return this.routeService.getStatistics();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get route by ID' })
  findOne(@Param('id') id: string) {
    return this.routeService.findOne(id);
  }
}
