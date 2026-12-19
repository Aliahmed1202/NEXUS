import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { RouteClient } from '../integrations/route.client';
import { DispatchController } from './controllers/dispatch.controller';
import { DispatchAssignment, DispatchAssignmentSchema } from './schemas/dispatch-assignment.schema';
import { DispatchHistory, DispatchHistorySchema } from './schemas/dispatch-history.schema';
import { DispatchRequest, DispatchRequestSchema } from './schemas/dispatch-request.schema';
import { DispatchService } from './services/dispatch.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: DispatchRequest.name, schema: DispatchRequestSchema },
      { name: DispatchAssignment.name, schema: DispatchAssignmentSchema },
      { name: DispatchHistory.name, schema: DispatchHistorySchema },
    ]),
  ],
  controllers: [DispatchController],
  providers: [DispatchService, EventBusService, RouteClient, JwtAuthGuard, RolesGuard],
  exports: [DispatchService],
})
export class DomainModule {}
