import { z } from 'zod'

export function createCollectionSchema(balance: number) {
  return z.object({
    amount: z.coerce
      .number({ error: 'Enter a valid amount' })
      .positive('Amount must be greater than 0')
      .max(balance, `Amount cannot exceed remaining balance of ₹${balance}`),
    mode: z.enum(['Cash', 'UPI']),
    note: z.string().trim().max(80, 'Note cannot exceed 80 characters').optional(),
  })
}

export type CollectionInput = z.infer<ReturnType<typeof createCollectionSchema>>
