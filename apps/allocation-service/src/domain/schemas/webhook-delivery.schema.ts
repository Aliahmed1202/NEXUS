import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WebhookDeliveryDocument = HydratedDocument<WebhookDelivery>;

@Schema({ collection: 'webhook_deliveries', timestamps: false })
export class WebhookDelivery {
  @Prop({ required: true, unique: true })
  deliveryId!: string;

  @Prop({ required: true, index: true })
  eventType!: string;

  @Prop({ required: true })
  targetUrl!: string;

  @Prop({ required: true })
  statusCode!: number;

  @Prop({ required: true })
  attemptCount!: number;

  @Prop({ type: Object, default: {} })
  redactedPayload!: Record<string, unknown>;

  @Prop({ type: Date, default: () => new Date(), index: true })
  deliveredAt!: Date;
}

export const WebhookDeliverySchema = SchemaFactory.createForClass(WebhookDelivery);
