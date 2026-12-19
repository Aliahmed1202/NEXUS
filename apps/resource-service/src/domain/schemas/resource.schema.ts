import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ResourceDocument = HydratedDocument<Resource>;

@Schema({ collection: 'resources', timestamps: true })
export class Resource {
  @Prop({ required: true, unique: true, index: true })
  resourceId!: string;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, index: true })
  category!: string;

  @Prop({ type: String })
  storageLocation?: string;

  @Prop({ required: true, min: 0, default: 0 })
  availableQuantity!: number;

  @Prop({ min: 0, default: 0 })
  reservedQuantity!: number;

  @Prop({ min: 0, default: 0 })
  deployedQuantity!: number;

  @Prop({ min: 0, default: 5 })
  lowStockThreshold!: number;

  createdAt!: Date;
  updatedAt!: Date;
}

export const ResourceSchema = SchemaFactory.createForClass(Resource);
