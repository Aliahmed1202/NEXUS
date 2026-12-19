import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RouteDocument = HydratedDocument<Route>;

@Schema({ collection: 'routes', timestamps: true })
export class Route {
  @Prop({ required: true, unique: true, index: true })
  routeId!: string;

  @Prop({ type: [Number], required: true })
  origin!: [number, number];

  @Prop({ type: [Number], required: true })
  destination!: [number, number];

  @Prop({ required: true })
  distanceKm!: number;

  @Prop({ required: true })
  estimatedDurationMinutes!: number;

  @Prop({ type: Object, required: true })
  geometry!: { type: 'LineString'; coordinates: Array<[number, number]> };

  @Prop({ default: 'SIMULATED_DETERMINISTIC' })
  routingMode!: string;
}

export const RouteSchema = SchemaFactory.createForClass(Route);
