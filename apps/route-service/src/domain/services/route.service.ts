import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventType } from '@nexus/event-contracts';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { CalculateRouteDto, CreateRestrictionDto } from '../dto/route.dto';
import { RoadRestriction, RoadRestrictionDocument } from '../schemas/road-restriction.schema';
import { RoadSegment, RoadSegmentDocument } from '../schemas/road-segment.schema';
import { RouteHistory, RouteHistoryDocument } from '../schemas/route-history.schema';
import { Route, RouteDocument } from '../schemas/route.schema';

@Injectable()
export class RouteService {
  constructor(
    @InjectModel(Route.name) private readonly routeModel: Model<RouteDocument>,
    @InjectModel(RoadSegment.name) private readonly segmentModel: Model<RoadSegmentDocument>,
    @InjectModel(RoadRestriction.name) private readonly restrictionModel: Model<RoadRestrictionDocument>,
    @InjectModel(RouteHistory.name) private readonly historyModel: Model<RouteHistoryDocument>,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async calculate(dto: CalculateRouteDto): Promise<Route> {
    const distanceKm = this.haversineKm(dto.origin, dto.destination);
    const activeRestrictions = await this.restrictionModel.countDocuments({ active: true });
    // Simulated deterministic urban speed: 40 km/h reduced slightly per active restriction
    const effectiveSpeedKmh = Math.max(15, 40 - activeRestrictions * 3);
    const estimatedDurationMinutes = Math.max(1, Math.round((distanceKm / effectiveSpeedKmh) * 60));

    const routeId = `RTE-${randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await this.routeModel.create({
      routeId,
      origin: dto.origin,
      destination: dto.destination,
      distanceKm: Number(distanceKm.toFixed(2)),
      estimatedDurationMinutes,
      geometry: { type: 'LineString', coordinates: [dto.origin, dto.destination] },
      routingMode: 'SIMULATED_DETERMINISTIC',
    });

    await this.historyModel.create({
      routeId,
      distanceKm: created.distanceKm,
      estimatedDurationMinutes,
    });

    await this.eventBus?.publish(EventType.ROUTE_CALCULATED, {
      routeId,
      distanceKm: created.distanceKm,
      estimatedDurationMinutes,
    });

    return created;
  }

  async calculateAlternatives(dto: CalculateRouteDto) {
    const primary = await this.calculate(dto);
    const midLng = (dto.origin[0] + dto.destination[0]) / 2 + 0.008;
    const midLat = (dto.origin[1] + dto.destination[1]) / 2 - 0.006;
    const altDistance = Number((primary.distanceKm * 1.18).toFixed(2));
    const altDuration = Math.max(2, Math.round(primary.estimatedDurationMinutes * 1.15));

    return {
      primary,
      alternatives: [
        {
          routeId: `${primary.routeId}-ALT1`,
          distanceKm: altDistance,
          estimatedDurationMinutes: altDuration,
          geometry: {
            type: 'LineString',
            coordinates: [dto.origin, [midLng, midLat], dto.destination],
          },
          routingMode: 'SIMULATED_DETERMINISTIC',
        },
      ],
    };
  }

  async findOne(routeId: string): Promise<Route> {
    const item = await this.routeModel.findOne({ routeId }).lean();
    if (!item) {
      throw new NotFoundException({ code: 'ROUTE_NOT_FOUND', message: `Route '${routeId}' not found.` });
    }
    return item;
  }

  async getRestrictions(): Promise<RoadRestriction[]> {
    return this.restrictionModel.find().lean();
  }

  async createRestriction(dto: CreateRestrictionDto): Promise<RoadRestriction> {
    const restrictionId = `RST-${randomUUID().slice(0, 8).toUpperCase()}`;
    return this.restrictionModel.create({
      restrictionId,
      roadName: dto.roadName,
      reason: dto.reason,
      active: true,
    });
  }

  async getStatistics() {
    const [totalRoutes, activeRestrictions] = await Promise.all([
      this.routeModel.countDocuments(),
      this.restrictionModel.countDocuments({ active: true }),
    ]);
    return { totalRoutes, activeRestrictions };
  }

  private haversineKm([lng1, lat1]: [number, number], [lng2, lat2]: [number, number]): number {
    const R = 6371;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
}
