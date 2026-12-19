import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { AnalyticsController } from './controllers/analytics.controller';
import { AnalyticsEvent, AnalyticsEventSchema } from './schemas/analytics-event.schema';
import { DailyMetric, DailyMetricSchema } from './schemas/daily-metric.schema';
import {
  IncidentMetric,
  IncidentMetricSchema,
  ResourceMetric,
  ResourceMetricSchema,
  ResponseMetric,
  ResponseMetricSchema,
  TelemetryMetric,
  TelemetryMetricSchema,
} from './schemas/domain-metrics.schema';
import { GeneratedReport, GeneratedReportSchema } from './schemas/generated-report.schema';
import { AnalyticsService } from './services/analytics.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: AnalyticsEvent.name, schema: AnalyticsEventSchema },
      { name: DailyMetric.name, schema: DailyMetricSchema },
      { name: IncidentMetric.name, schema: IncidentMetricSchema },
      { name: ResponseMetric.name, schema: ResponseMetricSchema },
      { name: ResourceMetric.name, schema: ResourceMetricSchema },
      { name: TelemetryMetric.name, schema: TelemetryMetricSchema },
      { name: GeneratedReport.name, schema: GeneratedReportSchema },
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, EventBusService, JwtAuthGuard, RolesGuard],
  exports: [AnalyticsService],
})
export class DomainModule {}
