import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type FacilityDocument = HydratedDocument<Facility>;

@Schema({ collection: 'facilities', timestamps: true })
export class Facility {
  @Prop({ required: true, unique: true, index: true })
  facilityId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  type!: string;

  @Prop({ required: true, index: true })
  zoneId!: string;
}

export const FacilitySchema = SchemaFactory.createForClass(Facility);
