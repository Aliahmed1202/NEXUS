import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { DispatchStatus, IncidentSeverity } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type DispatchRequestDocument = HydratedDocument<DispatchRequest>;

@Schema({ collection: 'dispatch_requests', timestamps: true })
export class DispatchRequest {
  @Prop({ required: true, unique: true, index: true })
  dispatchId!: string;

  @Prop({ required: true, index: true })
  incidentId!: string;

  @Prop({ type: String, enum: Object.values(IncidentSeverity), required: true })
  priority!: IncidentSeverity;

  @Prop({ type: String, enum: Object.values(DispatchStatus), default: DispatchStatus.PENDING, index: true })
  status!: DispatchStatus;

  @Prop({ type: String, index: true })
  assignedTeamId?: string;

  @Prop({ type: [String], default: [] })
  supportTeams!: string[];

  @Prop({ type: Date })
  acceptedAt?: Date;

  @Prop({ type: Date })
  onSiteAt?: Date;

  @Prop({ type: Date })
  completedAt?: Date;

  @Prop({ type: Number })
  responseDurationSeconds?: number;

  @Prop({ default: 1 })
  version!: number;

  createdAt!: Date;
  updatedAt!: Date;
}

export const DispatchRequestSchema = SchemaFactory.createForClass(DispatchRequest);
