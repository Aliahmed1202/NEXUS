import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type NotificationDeliveryDocument = HydratedDocument<NotificationDelivery>;

@Schema({ collection: 'notification_deliveries', timestamps: false })
export class NotificationDelivery {
  @Prop({ required: true, index: true })
  notificationId!: string;

  @Prop({ default: 'IN_APP' })
  channel!: string;

  @Prop({ default: 'DELIVERED' })
  status!: string;

  @Prop({ type: Date, default: () => new Date() })
  deliveredAt!: Date;
}

export const NotificationDeliverySchema = SchemaFactory.createForClass(NotificationDelivery);
