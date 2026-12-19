import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ResourceMaintenanceDocument = HydratedDocument<ResourceMaintenance>;

@Schema({ collection: 'resource_maintenance', timestamps: true })
export class ResourceMaintenance {
  @Prop({ required: true, index: true })
  resourceId!: string;

  @Prop({ required: true })
  notes!: string;
}

export const ResourceMaintenanceSchema = SchemaFactory.createForClass(ResourceMaintenance);
