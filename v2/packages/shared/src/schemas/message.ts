import { z } from 'zod';
import { emailSchema } from './auth';
import { objectIdSchema } from './common';

export const sendContactMessageSchema = z.object({
  recipientId: objectIdSchema,
  name: z.string().trim().min(2).max(80),
  email: emailSchema,
  message: z.string().trim().min(1).max(2000),
});

export type SendContactMessageInput = z.infer<typeof sendContactMessageSchema>;
