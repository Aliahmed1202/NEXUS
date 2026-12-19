import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TeamMemberDocument = HydratedDocument<TeamMember>;

@Schema({ collection: 'team_members', timestamps: true })
export class TeamMember {
  @Prop({ required: true, index: true })
  teamId!: string;

  @Prop({ required: true })
  fullName!: string;

  @Prop({ required: true })
  role!: string;
}

export const TeamMemberSchema = SchemaFactory.createForClass(TeamMember);
