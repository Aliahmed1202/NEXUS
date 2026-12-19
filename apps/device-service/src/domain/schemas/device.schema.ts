import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { DeviceStatus, DeviceType } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type DeviceDocument = HydratedDocument<Device>;

@Schema({ collection: 'devices', timestamps: true })
export class Device {
  @Prop({ required: true, unique: true, index: true })
  deviceId!: string;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ type: String, enum: Object.values(DeviceType), required: true, index: true })
  type!: DeviceType;

  @Prop({ type: String, enum: Object.values(DeviceStatus), default: DeviceStatus.ONLINE, index: true })
  status!: DeviceStatus;

  @Prop({ type: String, index: true })
  locationId?: string;

  @Prop({ type: Number, min: 0, max: 100, default: 100 })
  batteryLevel!: number;

  @Prop({ type: Date })
  lastHeartbeatAt?: Date;

  @Prop({ type: Boolean, default: true })
  isSimulated!: boolean;

  createdAt!: Date;
  updatedAt!: Date;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
