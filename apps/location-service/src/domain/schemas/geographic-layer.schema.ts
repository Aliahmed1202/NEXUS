import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type GeographicLayerDocument = HydratedDocument<GeographicLayer>;

@Schema({ collection: 'geographic_layers', timestamps: true })
export class GeographicLayer {
  @Prop({ required: true, unique: true })
  layerId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ default: true })
  visible!: boolean;
}

export const GeographicLayerSchema = SchemaFactory.createForClass(GeographicLayer);
