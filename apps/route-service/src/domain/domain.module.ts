import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { RouteController } from './controllers/route.controller';
import { RoadRestriction, RoadRestrictionSchema } from './schemas/road-restriction.schema';
import { RoadSegment, RoadSegmentSchema } from './schemas/road-segment.schema';
import { RouteHistory, RouteHistorySchema } from './schemas/route-history.schema';
import { Route, RouteSchema } from './schemas/route.schema';
import { RouteService } from './services/route.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: Route.name, schema: RouteSchema },
      { name: RoadSegment.name, schema: RoadSegmentSchema },
      { name: RoadRestriction.name, schema: RoadRestrictionSchema },
      { name: RouteHistory.name, schema: RouteHistorySchema },
    ]),
  ],
  controllers: [RouteController],
  providers: [RouteService, EventBusService, JwtAuthGuard, RolesGuard],
  exports: [RouteService],
})
export class DomainModule {}
