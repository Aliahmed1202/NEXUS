import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { LocationController } from './controllers/location.controller';
import { Facility, FacilitySchema } from './schemas/facility.schema';
import { GeographicLayer, GeographicLayerSchema } from './schemas/geographic-layer.schema';
import { Location, LocationSchema } from './schemas/location.schema';
import { Zone, ZoneSchema } from './schemas/zone.schema';
import { LocationService } from './services/location.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: Location.name, schema: LocationSchema },
      { name: Zone.name, schema: ZoneSchema },
      { name: Facility.name, schema: FacilitySchema },
      { name: GeographicLayer.name, schema: GeographicLayerSchema },
    ]),
  ],
  controllers: [LocationController],
  providers: [LocationService, EventBusService, JwtAuthGuard, RolesGuard],
  exports: [LocationService],
})
export class DomainModule {}
