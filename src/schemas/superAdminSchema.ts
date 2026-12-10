import { z } from 'zod'

export const superAdminOnboardingSchema = z.object({
  ownerName: z.string().trim().min(1, 'Owner name is required'),
  mobile: z
    .string()
    .trim()
    .transform((value) => value.replace(/[^0-9]/g, ''))
    .refine((value) => /^\d{10}$/.test(value), 'Enter a valid 10-digit mobile number'),
  planName: z.string().trim().min(1, 'Subscription plan is required'),
  active: z.boolean(),
})

export type SuperAdminOnboardingInput = z.infer<typeof superAdminOnboardingSchema>
