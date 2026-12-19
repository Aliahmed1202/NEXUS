import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RoadSegmentDocument = HydratedDocument<RoadSegment>;

@Schema({ collection: 'road_segments', timestamps: true })
export class RoadSegment {
  @Prop({ required: true, unique: true })
  segmentId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ default: 40 })
  speedLimitKmh!: number;
}

export const RoadSegmentSchema = SchemaFactory.createForClass(RoadSegment);
