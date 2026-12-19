import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TelemetryReadingDocument = HydratedDocument<TelemetryReading>;

@Schema({ collection: 'telemetry_readings', timestamps: false })
export class TelemetryReading {
  @Prop({ required: true, index: true })
  deviceId!: string;

  @Prop({ required: true, index: true })
  metric!: string;

  @Prop({ required: true })
  value!: number;

  @Prop({ required: true })
  unit!: string;

  @Prop({ type: Date, default: () => new Date(), index: true })
  timestamp!: Date;

  @Prop({ default: 'GOOD' })
  quality!: string;

  @Prop({ type: String, index: true })
  scenarioId?: string;
}

export const TelemetryReadingSchema = SchemaFactory.createForClass(TelemetryReading);
