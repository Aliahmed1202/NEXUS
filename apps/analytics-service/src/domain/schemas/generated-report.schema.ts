import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type GeneratedReportDocument = HydratedDocument<GeneratedReport>;

@Schema({ collection: 'generated_reports', timestamps: true })
export class GeneratedReport {
  @Prop({ required: true, unique: true, index: true })
  reportId!: string;

  @Prop({ required: true })
  reportType!: string;

  @Prop({ required: true })
  title!: string;

  @Prop({ type: Object, default: {} })
  summaryData!: Record<string, unknown>;

  @Prop({ type: String })
  generatedBy?: string;

  createdAt!: Date;
}

export const GeneratedReportSchema = SchemaFactory.createForClass(GeneratedReport);
