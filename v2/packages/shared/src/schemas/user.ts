import { z } from 'zod';
import { emailSchema, passwordSchema } from './auth';

export const updateUserInfoSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9]{8}$/, 'Phone must be 8 digits')
    .optional()
    .or(z.literal('')),
});

export const updateEmailSchema = z.object({
  email: emailSchema,
});

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: passwordSchema,
    newPasswordConfirmation: passwordSchema,
  })
  .refine((v) => v.newPassword === v.newPasswordConfirmation, {
    message: 'Passwords do not match',
    path: ['newPasswordConfirmation'],
  });

export const updateImageSchema = z.object({
  image: z.string().min(1),
});

export type UpdateUserInfoInput = z.infer<typeof updateUserInfoSchema>;
export type UpdateEmailInput = z.infer<typeof updateEmailSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
export type UpdateImageInput = z.infer<typeof updateImageSchema>;
