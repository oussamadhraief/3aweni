import { z } from 'zod';

export const createDonationSchema = z.object({
  amount: z.coerce.number().int().min(1).max(1_000_000),
  tip: z.coerce.number().int().min(0).max(1_000_000).default(0),
  incognito: z.boolean().default(false),
  message: z.string().max(150).default(''),
});

export type CreateDonationInput = z.infer<typeof createDonationSchema>;
