import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type LocationDocument = HydratedDocument<Location>;

@Schema({ collection: 'locations', timestamps: true })
export class Location {
  @Prop({ required: true, unique: true, index: true })
  locationId!: string;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, index: true })
  zoneId!: string;

  @Prop({ type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } })
  coordinates!: { type: 'Point'; coordinates: [number, number] };

  @Prop({ default: 0.3, min: 0, max: 1 })
  riskWeight!: number;

  createdAt!: Date;
}

export const LocationSchema = SchemaFactory.createForClass(Location);
LocationSchema.index({ coordinates: '2dsphere' });
