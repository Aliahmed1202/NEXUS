import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AllocationStatus } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type AllocationDocument = HydratedDocument<Allocation>;

@Schema({ collection: 'allocations', timestamps: true })
export class Allocation {
  @Prop({ required: true, unique: true, index: true })
  allocationId!: string;

  @Prop({ required: true, unique: true, index: true })
  idempotencyKey!: string;

  @Prop({ required: true, index: true })
  dispatchId!: string;

  @Prop({ required: true, index: true })
  resourceId!: string;

  @Prop({ required: true, min: 1 })
  quantity!: number;

  @Prop({ type: String, enum: Object.values(AllocationStatus), default: AllocationStatus.RESERVED, index: true })
  status!: AllocationStatus;

  @Prop({ type: String })
  approvedBy?: string;

  createdAt!: Date;
  updatedAt!: Date;
}

export const AllocationSchema = SchemaFactory.createForClass(Allocation);
