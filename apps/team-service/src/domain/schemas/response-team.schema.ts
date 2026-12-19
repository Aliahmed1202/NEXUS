import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { TeamStatus, TeamType } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type ResponseTeamDocument = HydratedDocument<ResponseTeam>;

@Schema({ collection: 'response_teams', timestamps: true })
export class ResponseTeam {
  @Prop({ required: true, unique: true, index: true })
  teamId!: string;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ type: String, enum: Object.values(TeamType), required: true, index: true })
  type!: TeamType;

  @Prop({ type: String, enum: Object.values(TeamStatus), default: TeamStatus.AVAILABLE, index: true })
  status!: TeamStatus;

  @Prop({ type: [String], default: [] })
  capabilities!: string[];

  @Prop({ type: String, index: true })
  zoneId?: string;

  @Prop({ type: Object })
  coordinates?: { type: 'Point'; coordinates: [number, number] };

  createdAt!: Date;
  updatedAt!: Date;
}

export const ResponseTeamSchema = SchemaFactory.createForClass(ResponseTeam);
