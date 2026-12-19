import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { RiskLevel } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type RiskHistoryDocument = HydratedDocument<RiskHistory>;

@Schema({ collection: 'risk_history', timestamps: false })
export class RiskHistory {
  @Prop({ required: true, index: true })
  incidentId!: string;

  @Prop({ required: true })
  assessmentId!: string;

  @Prop({ required: true })
  riskScore!: number;

  @Prop({ type: String, enum: Object.values(RiskLevel), required: true })
  riskLevel!: RiskLevel;

  @Prop({ type: Date, default: () => new Date(), index: true })
  recordedAt!: Date;
}

export const RiskHistorySchema = SchemaFactory.createForClass(RiskHistory);
