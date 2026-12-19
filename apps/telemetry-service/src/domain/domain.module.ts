import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { DeviceClient } from '../integrations/device.client';
import { MqttSubscriber } from '../integrations/mqtt.subscriber';
import { TelemetryController } from './controllers/telemetry.controller';
import { TelemetryGateway } from './gateways/telemetry.gateway';
import { AnomalyEvent, AnomalyEventSchema } from './schemas/anomaly-event.schema';
import { TelemetryAggregate, TelemetryAggregateSchema } from './schemas/telemetry-aggregate.schema';
import { TelemetryReading, TelemetryReadingSchema } from './schemas/telemetry-reading.schema';
import { TelemetryService } from './services/telemetry.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: TelemetryReading.name, schema: TelemetryReadingSchema },
      { name: TelemetryAggregate.name, schema: TelemetryAggregateSchema },
      { name: AnomalyEvent.name, schema: AnomalyEventSchema },
    ]),
  ],
  controllers: [TelemetryController],
  providers: [TelemetryService, TelemetryGateway, MqttSubscriber, EventBusService, DeviceClient, JwtAuthGuard, RolesGuard],
  exports: [TelemetryService],
})
export class DomainModule {}
