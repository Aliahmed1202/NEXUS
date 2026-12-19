import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type NotificationPreferenceDocument = HydratedDocument<NotificationPreference>;

@Schema({ collection: 'notification_preferences', timestamps: true })
export class NotificationPreference {
  @Prop({ required: true, unique: true, index: true })
  userId!: string;

  @Prop({ default: true })
  inAppEnabled!: boolean;

  @Prop({ default: false })
  simulatedEmailEnabled!: boolean;

  @Prop({ default: 'NORMAL' })
  minimumPriority!: string;
}

export const NotificationPreferenceSchema = SchemaFactory.createForClass(NotificationPreference);
