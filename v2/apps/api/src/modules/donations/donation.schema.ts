import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';

export type DonationDocument = HydratedDocument<Donation>;

@Schema({ timestamps: true, collection: 'donations' })
export class Donation {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null })
  user!: mongoose.Types.ObjectId | null;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Fundraiser', required: true, index: true })
  fundraiser!: mongoose.Types.ObjectId;

  @Prop({ required: true, min: 1, max: 1_000_000 })
  amount!: number;

  @Prop({ default: 0 })
  tip!: number;

  @Prop({ default: false })
  incognito!: boolean;

  @Prop({ default: '', maxlength: 150 })
  message!: string;

  @Prop({ type: String, enum: ['pending', 'succeeded', 'failed'], default: 'succeeded', index: true })
  status!: 'pending' | 'succeeded' | 'failed';

  @Prop()
  paymentRef?: string;

  @Prop()
  paymentProvider?: string;
}

export const DonationSchema = SchemaFactory.createForClass(Donation);

DonationSchema.index({ fundraiser: 1, status: 1, createdAt: -1 });
DonationSchema.index({ user: 1, createdAt: -1 });
