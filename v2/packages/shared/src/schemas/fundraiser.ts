import { z } from 'zod';
import { FUNDRAISER_CATEGORIES } from '../categories';
import { TUNISIAN_STATES } from '../states';
import { registerSchema } from './auth';

export const fundraiserCategorySchema = z.enum(FUNDRAISER_CATEGORIES);
export const tunisianStateSchema = z.enum(TUNISIAN_STATES);
export const fundraiserTypeSchema = z.enum(['Forme', 'Forsomeone']);

export const createFundraiserSchema = z.object({
  category: fundraiserCategorySchema,
  state: tunisianStateSchema,
  zipCode: z.coerce.number().int().min(1000).max(99999),
  type: fundraiserTypeSchema,
  title: z.string().trim().min(4).max(150),
  goal: z.coerce.number().int().min(50).max(1_000_000),
});

export const createFundraiserWithRegisterSchema = registerSchema.merge(
  createFundraiserSchema,
);

export const updateFundraiserSchema = z.object({
  category: fundraiserCategorySchema.optional(),
  state: tunisianStateSchema.optional(),
  zipCode: z.coerce.number().int().min(1000).max(99999).optional(),
  type: fundraiserTypeSchema.optional(),
  title: z.string().trim().min(4).max(150).optional(),
  goal: z.coerce.number().int().min(50).max(1_000_000).optional(),
  description: z.string().max(10_000).nullable().optional(),
});

export const updateFundraiserImageSchema = z.object({
  image: z.string().min(1),
});

export const updateFundraiserMediaSchema = z.object({
  secondaryImages: z.array(z.string()).max(12).optional(),
  secondaryVideos: z.array(z.string()).max(4).optional(),
});

export const searchFundraisersSchema = z.object({
  q: z.string().trim().optional(),
  category: z.union([fundraiserCategorySchema, z.array(fundraiserCategorySchema)]).optional(),
  state: tunisianStateSchema.optional(),
  nearMe: z.coerce.boolean().optional(),
  closeToGoal: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export type CreateFundraiserInput = z.infer<typeof createFundraiserSchema>;
export type CreateFundraiserWithRegisterInput = z.infer<
  typeof createFundraiserWithRegisterSchema
>;
export type UpdateFundraiserInput = z.infer<typeof updateFundraiserSchema>;
export type UpdateFundraiserImageInput = z.infer<typeof updateFundraiserImageSchema>;
export type UpdateFundraiserMediaInput = z.infer<typeof updateFundraiserMediaSchema>;
export type SearchFundraisersInput = z.infer<typeof searchFundraisersSchema>;
