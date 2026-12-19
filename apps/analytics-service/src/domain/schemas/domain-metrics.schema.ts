import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type IncidentMetricDocument = HydratedDocument<IncidentMetric>;
export type ResponseMetricDocument = HydratedDocument<ResponseMetric>;
export type ResourceMetricDocument = HydratedDocument<ResourceMetric>;
export type TelemetryMetricDocument = HydratedDocument<TelemetryMetric>;

@Schema({ collection: 'incident_metrics', timestamps: true })
export class IncidentMetric {
  @Prop({ required: true })
  category!: string;
  @Prop({ default: 0 })
  count!: number;
}

@Schema({ collection: 'response_metrics', timestamps: true })
export class ResponseMetric {
  @Prop({ required: true })
  teamId!: string;
  @Prop({ default: 0 })
  avgResponseMinutes!: number;
  @Prop({ default: 0 })
  completedDispatches!: number;
}

@Schema({ collection: 'resource_metrics', timestamps: true })
export class ResourceMetric {
  @Prop({ required: true })
  category!: string;
  @Prop({ default: 0 })
  utilizationPercent!: number;
}

@Schema({ collection: 'telemetry_metrics', timestamps: true })
export class TelemetryMetric {
  @Prop({ required: true })
  metric!: string;
  @Prop({ default: 100 })
  sensorUptimePercent!: number;
  @Prop({ default: 0 })
  anomalyCount!: number;
}

export const IncidentMetricSchema = SchemaFactory.createForClass(IncidentMetric);
export const ResponseMetricSchema = SchemaFactory.createForClass(ResponseMetric);
export const ResourceMetricSchema = SchemaFactory.createForClass(ResourceMetric);
export const TelemetryMetricSchema = SchemaFactory.createForClass(TelemetryMetric);
