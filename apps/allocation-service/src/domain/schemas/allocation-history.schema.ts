import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AllocationHistoryDocument = HydratedDocument<AllocationHistory>;

@Schema({ collection: 'allocation_history', timestamps: false })
export class AllocationHistory {
  @Prop({ required: true, index: true })
  allocationId!: string;

  @Prop({ required: true })
  action!: string;

  @Prop({ type: String })
  actorId?: string;

  @Prop({ type: Date, default: () => new Date() })
  timestamp!: Date;
}

export const AllocationHistorySchema = SchemaFactory.createForClass(AllocationHistory);
