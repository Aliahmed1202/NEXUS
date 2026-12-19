import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { RiskLevel } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type RiskAssessmentDocument = HydratedDocument<RiskAssessment>;

@Schema({ collection: 'risk_assessments', timestamps: true })
export class RiskAssessment {
  @Prop({ required: true, unique: true, index: true })
  assessmentId!: string;

  @Prop({ required: true, index: true })
  incidentId!: string;

  @Prop({ required: true, min: 0, max: 100 })
  riskScore!: number;

  @Prop({ type: String, enum: Object.values(RiskLevel), required: true, index: true })
  riskLevel!: RiskLevel;

  @Prop({ default: 'risk-baseline-v1' })
  modelVersion!: string;

  @Prop({ type: [{ name: String, contribution: Number }], default: [] })
  factors!: Array<{ name: string; contribution: number }>;

  @Prop({ default: false })
  requiresHumanReview!: boolean;

  @Prop({ type: String })
  recommendation!: string;

  @Prop({ type: String })
  assessedBy?: string;

  createdAt!: Date;
}

export const RiskAssessmentSchema = SchemaFactory.createForClass(RiskAssessment);
