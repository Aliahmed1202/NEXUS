import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { NotificationPriority } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type NotificationDocument = HydratedDocument<Notification>;

@Schema({ collection: 'notifications', timestamps: true })
export class Notification {
  @Prop({ required: true, unique: true, index: true })
  notificationId!: string;

  @Prop({ required: true, index: true })
  recipientId!: string;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  message!: string;

  @Prop({ default: 'SYSTEM' })
  category!: string;

  @Prop({ type: String, enum: Object.values(NotificationPriority), default: NotificationPriority.NORMAL })
  priority!: NotificationPriority;

  @Prop({ default: false, index: true })
  read!: boolean;

  @Prop({ default: false })
  acknowledged!: boolean;

  @Prop({ type: String, index: true })
  deduplicationKey?: string;

  createdAt!: Date;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
