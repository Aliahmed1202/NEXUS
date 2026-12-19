import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AllocationRequestDocument = HydratedDocument<AllocationRequest>;

@Schema({ collection: 'allocation_requests', timestamps: true })
export class AllocationRequest {
  @Prop({ required: true, unique: true })
  requestId!: string;

  @Prop({ required: true, index: true })
  dispatchId!: string;

  @Prop({ required: true })
  resourceId!: string;

  @Prop({ required: true, min: 1 })
  quantity!: number;
}

export const AllocationRequestSchema = SchemaFactory.createForClass(AllocationRequest);
