import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { TeamStatus } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type TeamStatusHistoryDocument = HydratedDocument<TeamStatusHistory>;

@Schema({ collection: 'team_status_history', timestamps: false })
export class TeamStatusHistory {
  @Prop({ required: true, index: true })
  teamId!: string;

  @Prop({ type: String, enum: Object.values(TeamStatus), required: true })
  status!: TeamStatus;

  @Prop({ type: Date, default: () => new Date(), index: true })
  recordedAt!: Date;
}

export const TeamStatusHistorySchema = SchemaFactory.createForClass(TeamStatusHistory);
