import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type IncidentTimelineDocument = HydratedDocument<IncidentTimeline>;

@Schema({ collection: 'incident_timeline', timestamps: false })
export class IncidentTimeline {
  @Prop({ required: true, index: true })
  incidentId!: string;

  @Prop({ required: true })
  eventType!: string;

  @Prop({ type: String })
  previousStatus?: string;

  @Prop({ type: String })
  newStatus?: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ type: String })
  actorId?: string;

  @Prop({ type: Date, default: () => new Date(), index: true })
  timestamp!: Date;
}

export const IncidentTimelineSchema = SchemaFactory.createForClass(IncidentTimeline);
