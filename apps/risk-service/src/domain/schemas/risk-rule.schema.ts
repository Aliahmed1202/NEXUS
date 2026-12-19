import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RiskRuleDocument = HydratedDocument<RiskRule>;

@Schema({ collection: 'risk_rules', timestamps: true })
export class RiskRule {
  @Prop({ required: true, unique: true, index: true })
  ruleId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, min: 0, max: 1 })
  weight!: number;

  @Prop({ default: true })
  enabled!: boolean;
}

export const RiskRuleSchema = SchemaFactory.createForClass(RiskRule);
