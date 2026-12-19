import { Body, Controller, Get, MessageEvent, Param, Post, Query, Sse, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@nexus/shared-types';
import { randomUUID } from 'crypto';
import { fromEvent, interval, map, merge, Observable } from 'rxjs';
import { Public, Roles } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateLocationDto, NearbyQueryDto } from '../dto/location.dto';
import { LocationService } from '../services/location.service';

@ApiTags('Locations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('locations')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR)
  @ApiOperation({ summary: 'Create a geographic location with GeoJSON [lng, lat]' })
  create(@Body() dto: CreateLocationDto) {
    return this.locationService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all locations' })
  findAll() {
    return this.locationService.findAll();
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Find locations near [lng, lat] within radiusMeters' })
  findNearby(@Query() query: NearbyQueryDto) {
    return this.locationService.findNearby(query);
  }

  @Get('zones')
  @ApiOperation({ summary: 'List city zones' })
  getZones() {
    return this.locationService.getZones();
  }

  @Get('geojson')
  @ApiOperation({ summary: 'Export locations as GeoJSON FeatureCollection' })
  getGeoJson() {
    return this.locationService.getGeoJson();
  }

  @Get('heatmap')
  @ApiOperation({ summary: 'Get risk heatmap points' })
  getHeatmap() {
    return this.locationService.getHeatmap();
  }

  @Public()
  @Sse('events/stream')
  @ApiOperation({ summary: 'Server-Sent Events stream for real-time geographic updates' })
  streamGeoUpdates(): Observable<MessageEvent> {
    const updates$ = fromEvent(this.locationService.geoUpdateEmitter, 'geo-update').pipe(
      map((event): MessageEvent => ({
        id: randomUUID(),
        type: 'geo-update',
        data: event as Record<string, unknown>,
      })),
    );
    const heartbeat$ = interval(15000).pipe(
      map((): MessageEvent => ({
        id: randomUUID(),
        type: 'heartbeat',
        data: { timestamp: new Date().toISOString() },
      })),
    );
    return merge(updates$, heartbeat$);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get location by ID' })
  findOne(@Param('id') id: string) {
    return this.locationService.findOne(id);
  }
}
