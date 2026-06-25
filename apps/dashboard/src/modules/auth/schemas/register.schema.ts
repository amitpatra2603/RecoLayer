import { z } from 'zod';

export const registerSchema = z.object({
  companyName: z
    .string()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name is too long'),
  slug: z
    .string()
    .min(3, 'Subdomain must be at least 3 characters')
    .max(30, 'Subdomain cannot exceed 30 characters')
    .regex(/^[a-z0-9]+$/, 'Only lowercase letters and numbers — no spaces or hyphens'),
  ownerName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  ownerEmail: z.string().email('Please enter a valid email address'),
  ownerMobile: z
    .string()
    .regex(/^[+\d\s\-()]+$/, 'Please enter a valid mobile number')
    .min(7, 'Please enter a valid mobile number')
    .max(15, 'Mobile number is too long')
    .optional()
    .or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  terms: z.boolean().refine((v) => v === true, 'You must accept the terms to continue'),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
