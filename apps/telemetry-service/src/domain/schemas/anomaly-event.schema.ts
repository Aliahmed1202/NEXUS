import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AnomalyEventDocument = HydratedDocument<AnomalyEvent>;

@Schema({ collection: 'anomaly_events', timestamps: false })
export class AnomalyEvent {
  @Prop({ required: true, index: true })
  deviceId!: string;

  @Prop({ required: true })
  metric!: string;

  @Prop({ required: true })
  observedValue!: number;

  @Prop({ type: [Number], required: true })
  expectedRange!: [number, number];

  @Prop({ required: true, min: 0, max: 100 })
  anomalyScore!: number;

  @Prop({ type: Date, default: () => new Date(), index: true })
  detectedAt!: Date;

  @Prop({ default: 'DETECTED' })
  status!: string;
}

export const AnomalyEventSchema = SchemaFactory.createForClass(AnomalyEvent);
