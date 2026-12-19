import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ZoneDocument = HydratedDocument<Zone>;

@Schema({ collection: 'zones', timestamps: true })
export class Zone {
  @Prop({ required: true, unique: true, index: true })
  zoneId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ default: 'LOW' })
  riskLevel!: string;

  @Prop({ type: Object })
  boundary?: Record<string, unknown>;
}

export const ZoneSchema = SchemaFactory.createForClass(Zone);
