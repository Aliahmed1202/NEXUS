import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type InventoryTransactionDocument = HydratedDocument<InventoryTransaction>;

@Schema({ collection: 'inventory_transactions', timestamps: false })
export class InventoryTransaction {
  @Prop({ required: true, index: true })
  resourceId!: string;

  @Prop({ required: true })
  delta!: number;

  @Prop({ required: true })
  reason!: string;

  @Prop({ type: String })
  actorId?: string;

  @Prop({ type: Date, default: () => new Date(), index: true })
  timestamp!: Date;
}

export const InventoryTransactionSchema = SchemaFactory.createForClass(InventoryTransaction);
