import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type NotificationTemplateDocument = HydratedDocument<NotificationTemplate>;

@Schema({ collection: 'notification_templates', timestamps: true })
export class NotificationTemplate {
  @Prop({ required: true, unique: true })
  templateKey!: string;

  @Prop({ required: true })
  titleTemplate!: string;

  @Prop({ required: true })
  bodyTemplate!: string;
}

export const NotificationTemplateSchema = SchemaFactory.createForClass(NotificationTemplate);
