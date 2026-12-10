import { z } from 'zod'

const mobileSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[^0-9]/g, ''))
  .refine((value) => /^\d{10}$/.test(value), 'Enter a valid 10-digit mobile number')

export const authSchema = z.object({
  mobile: mobileSchema,
  pin: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Enter a 4-digit PIN'),
})

export type AuthInput = z.infer<typeof authSchema>
