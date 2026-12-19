import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DispatchHistoryDocument = HydratedDocument<DispatchHistory>;

@Schema({ collection: 'dispatch_history', timestamps: false })
export class DispatchHistory {
  @Prop({ required: true, index: true })
  dispatchId!: string;

  @Prop({ required: true })
  action!: string;

  @Prop({ type: String })
  previousStatus?: string;

  @Prop({ type: String })
  newStatus?: string;

  @Prop({ type: String })
  actorId?: string;

  @Prop({ type: Date, default: () => new Date(), index: true })
  timestamp!: Date;
}

export const DispatchHistorySchema = SchemaFactory.createForClass(DispatchHistory);
