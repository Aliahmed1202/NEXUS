import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { RiskLevel } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type RiskThresholdDocument = HydratedDocument<RiskThreshold>;

@Schema({ collection: 'risk_thresholds', timestamps: true })
export class RiskThreshold {
  @Prop({ type: String, enum: Object.values(RiskLevel), required: true, unique: true })
  level!: RiskLevel;

  @Prop({ required: true })
  minScore!: number;

  @Prop({ required: true })
  maxScore!: number;
}

export const RiskThresholdSchema = SchemaFactory.createForClass(RiskThreshold);
