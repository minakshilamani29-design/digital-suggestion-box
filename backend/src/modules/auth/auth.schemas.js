import { z } from 'zod';

const emailSchema = z.string().trim().email('Enter a valid email address.').transform((v) => v.toLowerCase());
const passwordSchema = z.string().min(8, 'Password must be at least 8 characters.');

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required.' })
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(80, 'Name must be 80 characters or fewer.'),
  email: emailSchema,
  password: passwordSchema,
  // role is intentionally ignored/overridden server-side
  role: z.string().optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
});
