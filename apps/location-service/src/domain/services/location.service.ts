import { Injectable, NotFoundException, OnModuleInit, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DomainEventEnvelope, EventType } from '@nexus/event-contracts';
import { randomUUID } from 'crypto';
import { EventEmitter } from 'events';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { CreateLocationDto, NearbyQueryDto } from '../dto/location.dto';
import { Facility, FacilityDocument } from '../schemas/facility.schema';
import { GeographicLayer, GeographicLayerDocument } from '../schemas/geographic-layer.schema';
import { Location, LocationDocument } from '../schemas/location.schema';
import { Zone, ZoneDocument } from '../schemas/zone.schema';

@Injectable()
export class LocationService implements OnModuleInit {
  public readonly geoUpdateEmitter = new EventEmitter();

  constructor(
    @InjectModel(Location.name) private readonly locationModel: Model<LocationDocument>,
    @InjectModel(Zone.name) private readonly zoneModel: Model<ZoneDocument>,
    @InjectModel(Facility.name) private readonly facilityModel: Model<FacilityDocument>,
    @InjectModel(GeographicLayer.name) private readonly layerModel: Model<GeographicLayerDocument>,
    @Optional() private readonly eventBus?: EventBusService,
  ) {
    this.geoUpdateEmitter.setMaxListeners(200);
  }

  async onModuleInit(): Promise<void> {
    if (this.eventBus) {
      await this.eventBus.subscribe(
        'location-service.events',
        [EventType.INCIDENT_CREATED, EventType.TEAM_LOCATION_UPDATED],
        async (envelope: DomainEventEnvelope) => {
          this.geoUpdateEmitter.emit('geo-update', envelope);
        },
      );
    }
  }

  async create(dto: CreateLocationDto): Promise<Location> {
    const locationId = `LOC-${randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await this.locationModel.create({
      locationId,
      name: dto.name.trim(),
      zoneId: dto.zoneId,
      coordinates: { type: 'Point', coordinates: [dto.longitude, dto.latitude] },
      riskWeight: dto.riskWeight,
    });
    await this.eventBus?.publish(EventType.LOCATION_ZONE_UPDATED, {
      locationId,
      zoneId: dto.zoneId,
      coordinates: [dto.longitude, dto.latitude],
    });
    this.geoUpdateEmitter.emit('geo-update', {
      eventId: randomUUID(),
      eventType: EventType.LOCATION_ZONE_UPDATED,
      payload: { locationId, zoneId: dto.zoneId, coordinates: [dto.longitude, dto.latitude] },
    });
    return created;
  }

  async findAll(): Promise<Location[]> {
    return this.locationModel.find().sort({ createdAt: -1 }).limit(200).lean();
  }

  async findOne(locationId: string): Promise<Location> {
    const item = await this.locationModel.findOne({ locationId }).lean();
    if (!item) {
      throw new NotFoundException({ code: 'LOCATION_NOT_FOUND', message: `Location '${locationId}' not found.` });
    }
    return item;
  }

  async findNearby(query: NearbyQueryDto): Promise<Location[]> {
    return this.locationModel.find({
      coordinates: {
        $near: {
          $geometry: { type: 'Point', coordinates: [query.lng, query.lat] },
          $maxDistance: query.radiusMeters,
        },
      },
    }).limit(50).lean();
  }

  async getZones(): Promise<Zone[]> {
    return this.zoneModel.find().lean();
  }

  async getGeoJson() {
    const locations = await this.locationModel.find().lean();
    return {
      type: 'FeatureCollection',
      features: locations.map((loc) => ({
        type: 'Feature',
        geometry: loc.coordinates,
        properties: {
          locationId: loc.locationId,
          name: loc.name,
          zoneId: loc.zoneId,
          riskWeight: loc.riskWeight,
        },
      })),
    };
  }

  async getHeatmap() {
    const locations = await this.locationModel.find().lean();
    return locations.map((loc) => ({
      locationId: loc.locationId,
      coordinates: loc.coordinates.coordinates,
      intensity: loc.riskWeight,
    }));
  }
}
