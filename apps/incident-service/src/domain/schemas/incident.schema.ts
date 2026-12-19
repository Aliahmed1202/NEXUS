import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IncidentSeverity, IncidentStatus, IncidentType } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type IncidentDocument = HydratedDocument<Incident>;

@Schema({ collection: 'incidents', timestamps: true })
export class Incident {
  @Prop({ required: true, unique: true, index: true })
  incidentId!: string;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ type: String, enum: Object.values(IncidentType), required: true, index: true })
  type!: IncidentType;

  @Prop({ type: String, enum: Object.values(IncidentSeverity), required: true, index: true })
  severity!: IncidentSeverity;

  @Prop({ type: String, enum: Object.values(IncidentStatus), default: IncidentStatus.REPORTED, index: true })
  status!: IncidentStatus;

  @Prop({ type: String, index: true })
  locationId?: string;

  @Prop({ type: Object })
  coordinates?: { type: 'Point'; coordinates: [number, number] };

  @Prop({ type: String, default: 'MANUAL' })
  source!: 'MANUAL' | 'SENSOR' | 'SIMULATION';

  @Prop({ type: String })
  sourceDeviceId?: string;

  @Prop({ type: String })
  assignedTeamId?: string;

  @Prop({ type: String })
  createdBy?: string;

  @Prop({ type: String, index: true })
  scenarioId?: string;

  @Prop({ default: false })
  isSimulated!: boolean;

  @Prop({ type: Date })
  resolvedAt?: Date;

  @Prop({ default: 1 })
  version!: number;

  createdAt!: Date;
  updatedAt!: Date;
}

export const IncidentSchema = SchemaFactory.createForClass(Incident);
