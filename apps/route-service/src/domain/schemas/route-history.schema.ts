import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RouteHistoryDocument = HydratedDocument<RouteHistory>;

@Schema({ collection: 'route_history', timestamps: false })
export class RouteHistory {
  @Prop({ required: true, index: true })
  routeId!: string;

  @Prop({ required: true })
  distanceKm!: number;

  @Prop({ required: true })
  estimatedDurationMinutes!: number;

  @Prop({ type: Date, default: () => new Date() })
  calculatedAt!: Date;
}

export const RouteHistorySchema = SchemaFactory.createForClass(RouteHistory);
