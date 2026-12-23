import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { FUNDRAISER_CATEGORIES, TUNISIAN_STATES } from '@3aweni/shared';

export type FundraiserDocument = HydratedDocument<Fundraiser>;

@Schema({ timestamps: true, collection: 'fundraisers' })
export class Fundraiser {
  @Prop({ type: String, required: true, enum: FUNDRAISER_CATEGORIES })
  category!: (typeof FUNDRAISER_CATEGORIES)[number];

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true })
  user!: mongoose.Types.ObjectId;

  @Prop({ type: String, required: true, enum: TUNISIAN_STATES })
  state!: (typeof TUNISIAN_STATES)[number];

  @Prop({ required: true, trim: true })
  zipCode!: number;

  @Prop({ type: String, required: true, enum: ['Forme', 'Forsomeone'] })
  type!: 'Forme' | 'Forsomeone';

  @Prop({ required: true, min: 50, max: 1_000_000 })
  goal!: number;

  @Prop({ type: String, default: null })
  description?: string | null;

  @Prop({ type: String, default: null })
  image?: string | null;

  @Prop({ required: true, minlength: 4, maxlength: 150 })
  title!: string;

  @Prop({ default: false })
  archived!: boolean;

  @Prop({ type: [String], default: [] })
  secondaryImages!: string[];

  @Prop({ type: [String], default: [] })
  secondaryVideos!: string[];
}

export const FundraiserSchema = SchemaFactory.createForClass(Fundraiser);

FundraiserSchema.index({ title: 'text', description: 'text' });
FundraiserSchema.index({ category: 1, archived: 1, createdAt: -1 });
FundraiserSchema.index({ state: 1, archived: 1, createdAt: -1 });
