import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TeamShiftDocument = HydratedDocument<TeamShift>;

@Schema({ collection: 'team_shifts', timestamps: true })
export class TeamShift {
  @Prop({ required: true, index: true })
  teamId!: string;

  @Prop({ required: true })
  shiftName!: string;

  @Prop({ default: true })
  active!: boolean;
}

export const TeamShiftSchema = SchemaFactory.createForClass(TeamShift);
