import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type IncidentNoteDocument = HydratedDocument<IncidentNote>;

@Schema({ collection: 'incident_notes', timestamps: { createdAt: true, updatedAt: false } })
export class IncidentNote {
  @Prop({ required: true, index: true })
  incidentId!: string;

  @Prop({ required: true })
  authorId!: string;

  @Prop({ required: true })
  content!: string;

  createdAt!: Date;
}

export const IncidentNoteSchema = SchemaFactory.createForClass(IncidentNote);
