
import { z } from 'zod';

export const registerSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Name must contain at least 2 characters.')
    .max(80, 'Name is too long.'),

  email: z
    .string()
    .trim()
    .email('Enter a valid email address.')
    .max(254)
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(12, 'Password must contain at least 12 characters.')
    .max(72, 'Password is too long.'),

  role: z.enum(['LEARNER', 'TEACHER', 'PARENT']),
  ageBand: z.enum(['early', 'adventure', 'creative', 'independent']).optional(),
  invitationCode: z.string().max(120).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email().max(254)
    .transform((value) => value.toLowerCase()),

  password: z.string().min(1).max(72),
});

export type LoginInput = z.infer<typeof loginSchema>;
