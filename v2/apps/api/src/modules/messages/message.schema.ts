import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';

export type ContactMessageDocument = HydratedDocument<ContactMessage>;

@Schema({ timestamps: true, collection: 'contactmessages' })
export class ContactMessage {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null })
  senderId!: mongoose.Types.ObjectId | null;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true })
  recipientId!: mongoose.Types.ObjectId;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, trim: true, lowercase: true })
  email!: string;

  @Prop({ required: true, maxlength: 2000 })
  message!: string;

  @Prop({ default: false })
  seen!: boolean;
}

export const ContactMessageSchema = SchemaFactory.createForClass(ContactMessage);
ContactMessageSchema.index({ recipientId: 1, createdAt: -1 });
