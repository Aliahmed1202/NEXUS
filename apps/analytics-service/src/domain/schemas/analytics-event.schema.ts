import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AnalyticsEventDocument = HydratedDocument<AnalyticsEvent>;

@Schema({ collection: 'analytics_events', timestamps: false })
export class AnalyticsEvent {
  @Prop({ required: true, index: true })
  eventId!: string;

  @Prop({ required: true, index: true })
  eventType!: string;

  @Prop({ required: true })
  source!: string;

  @Prop({ type: Object, default: {} })
  payload!: Record<string, unknown>;

  @Prop({ type: Date, default: () => new Date(), index: true })
  recordedAt!: Date;
}

export const AnalyticsEventSchema = SchemaFactory.createForClass(AnalyticsEvent);
