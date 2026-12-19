import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RoadRestrictionDocument = HydratedDocument<RoadRestriction>;

@Schema({ collection: 'road_restrictions', timestamps: true })
export class RoadRestriction {
  @Prop({ required: true, unique: true, index: true })
  restrictionId!: string;

  @Prop({ required: true })
  roadName!: string;

  @Prop({ required: true })
  reason!: string;

  @Prop({ default: true })
  active!: boolean;
}

export const RoadRestrictionSchema = SchemaFactory.createForClass(RoadRestriction);
