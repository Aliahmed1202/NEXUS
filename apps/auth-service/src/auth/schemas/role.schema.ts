import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { UserRole } from '@nexus/shared-types';
import { HydratedDocument } from 'mongoose';

export type RoleDocument = HydratedDocument<Role>;

@Schema({ collection: 'roles', timestamps: true })
export class Role {
  @Prop({ type: String, enum: Object.values(UserRole), required: true, unique: true })
  name!: UserRole;

  @Prop({ required: true })
  description!: string;

  @Prop({ type: [String], default: [] })
  permissions!: string[];
}

export const RoleSchema = SchemaFactory.createForClass(Role);
