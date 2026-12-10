import { z } from 'zod'

const mobileSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[^0-9]/g, ''))
  .refine((value) => /^\d{10}$/.test(value), 'Enter a valid 10-digit mobile number')

export const customerSchema = z.object({
  shopName: z.string().trim().min(1, 'Shop name is required'),
  name: z.string().trim().min(1, 'Customer name is required'),
  phone: mobileSchema,
  address: z.string().trim().min(1, 'Shop address is required'),
  routeId: z.string().trim().min(1, 'Select a route'),
  proofType: z.enum(['Aadhaar', 'Voter ID', 'PAN']),
  proofNumber: z.string().trim().min(1, 'ID proof number is required'),
  alternateName: z.string().trim().min(1, 'Alternate contact name is required'),
  alternatePhone: mobileSchema,
  alternateAddress: z.string().trim().min(1, 'Alternate contact address is required'),
})

export type CustomerInput = z.infer<typeof customerSchema>
