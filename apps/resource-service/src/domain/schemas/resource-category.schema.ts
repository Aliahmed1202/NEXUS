import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ResourceCategoryDocument = HydratedDocument<ResourceCategory>;

@Schema({ collection: 'resource_categories', timestamps: true })
export class ResourceCategory {
  @Prop({ required: true, unique: true })
  name!: string;

  @Prop({ type: String })
  description?: string;
}

export const ResourceCategorySchema = SchemaFactory.createForClass(ResourceCategory);
