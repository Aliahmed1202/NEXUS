import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DailyMetricDocument = HydratedDocument<DailyMetric>;

@Schema({ collection: 'daily_metrics', timestamps: true })
export class DailyMetric {
  @Prop({ required: true, unique: true, index: true })
  date!: string;

  @Prop({ default: 0 })
  incidentCount!: number;

  @Prop({ default: 0 })
  resolvedCount!: number;

  @Prop({ default: 0 })
  anomalyCount!: number;

  @Prop({ default: 0 })
  avgResponseTimeMinutes!: number;
}

export const DailyMetricSchema = SchemaFactory.createForClass(DailyMetric);
