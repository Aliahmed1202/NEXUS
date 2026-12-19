import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DeviceConfigDocument = HydratedDocument<DeviceConfig>;

@Schema({ collection: 'device_configurations', timestamps: true })
export class DeviceConfig {
  @Prop({ required: true, unique: true, index: true })
  deviceId!: string;

  @Prop({ default: 5000 })
  samplingIntervalMs!: number;

  @Prop({ type: Object, default: {} })
  thresholds!: Record<string, { min: number; max: number }>;
}

export const DeviceConfigSchema = SchemaFactory.createForClass(DeviceConfig);
