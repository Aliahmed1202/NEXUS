import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type LoginAttemptDocument = HydratedDocument<LoginAttempt>;

@Schema({ collection: 'login_attempts', timestamps: false })
export class LoginAttempt {
  @Prop({ required: true, lowercase: true, trim: true, index: true })
  email!: string;

  @Prop({ type: String })
  ipAddress?: string;

  @Prop({ required: true })
  success!: boolean;

  @Prop({ type: String })
  reason?: string;

  @Prop({ type: Date, default: () => new Date(), index: true })
  timestamp!: Date;
}

export const LoginAttemptSchema = SchemaFactory.createForClass(LoginAttempt);
