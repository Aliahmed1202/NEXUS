import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MaintenanceLogDocument = HydratedDocument<MaintenanceLog>;

@Schema({ collection: 'maintenance_logs', timestamps: true })
export class MaintenanceLog {
  @Prop({ required: true, index: true })
  deviceId!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ type: String })
  performedBy?: string;
}

export const MaintenanceLogSchema = SchemaFactory.createForClass(MaintenanceLog);
