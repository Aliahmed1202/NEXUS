import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TelemetryAggregateDocument = HydratedDocument<TelemetryAggregate>;

@Schema({ collection: 'telemetry_aggregates', timestamps: false })
export class TelemetryAggregate {
  @Prop({ required: true, index: true })
  deviceId!: string;

  @Prop({ required: true })
  metric!: string;

  @Prop({ default: '1h' })
  interval!: string;

  @Prop({ required: true })
  minimum!: number;

  @Prop({ required: true })
  maximum!: number;

  @Prop({ required: true })
  average!: number;

  @Prop({ required: true })
  count!: number;

  @Prop({ type: Date, default: () => new Date() })
  timestamp!: Date;
}

export const TelemetryAggregateSchema = SchemaFactory.createForClass(TelemetryAggregate);
