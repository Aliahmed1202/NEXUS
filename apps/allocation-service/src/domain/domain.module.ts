import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { AllocationController } from './controllers/allocation.controller';
import { AllocationHistory, AllocationHistorySchema } from './schemas/allocation-history.schema';
import { AllocationRequest, AllocationRequestSchema } from './schemas/allocation-request.schema';
import { Allocation, AllocationSchema } from './schemas/allocation.schema';
import { WebhookDelivery, WebhookDeliverySchema } from './schemas/webhook-delivery.schema';
import { AllocationService } from './services/allocation.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: Allocation.name, schema: AllocationSchema },
      { name: AllocationRequest.name, schema: AllocationRequestSchema },
      { name: AllocationHistory.name, schema: AllocationHistorySchema },
      { name: WebhookDelivery.name, schema: WebhookDeliverySchema },
    ]),
  ],
  controllers: [AllocationController],
  providers: [AllocationService, EventBusService, JwtAuthGuard, RolesGuard],
  exports: [AllocationService],
})
export class DomainModule {}
