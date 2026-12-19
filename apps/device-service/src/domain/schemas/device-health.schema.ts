import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { DeviceStatus } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type DeviceHealthDocument = HydratedDocument<DeviceHealth>;

@Schema({ collection: 'device_health', timestamps: false })
export class DeviceHealth {
  @Prop({ required: true, index: true })
  deviceId!: string;

  @Prop({ type: String, enum: Object.values(DeviceStatus), required: true })
  status!: DeviceStatus;

  @Prop({ required: true })
  batteryLevel!: number;

  @Prop({ type: Date, default: () => new Date(), index: true })
  recordedAt!: Date;
}

export const DeviceHealthSchema = SchemaFactory.createForClass(DeviceHealth);
