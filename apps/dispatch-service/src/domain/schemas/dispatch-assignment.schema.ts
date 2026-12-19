import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DispatchAssignmentDocument = HydratedDocument<DispatchAssignment>;

@Schema({ collection: 'dispatch_assignments', timestamps: true })
export class DispatchAssignment {
  @Prop({ required: true, index: true })
  dispatchId!: string;

  @Prop({ required: true, index: true })
  teamId!: string;

  @Prop({ type: String })
  assignedBy?: string;

  @Prop({ default: 'ACTIVE' })
  state!: string;
}

export const DispatchAssignmentSchema = SchemaFactory.createForClass(DispatchAssignment);
