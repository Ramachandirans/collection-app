import { z } from 'zod'

export const loanSchema = z
  .object({
    principal: z.coerce.number().positive('Loan principal must be greater than 0'),
    cadence: z.enum(['Daily', 'Weekly', 'Monthly', 'Flexible']),
    installmentLimit: z.union([z.coerce.number().positive(), z.literal(''), z.undefined()]),
    durationDays: z.coerce.number().int('Duration must be a whole number').positive('Duration must be greater than 0'),
    startDate: z.string().trim().min(1, 'Start date is required'),
  })
  .superRefine((value, context) => {
    if (value.cadence === 'Daily' && (value.installmentLimit === '' || value.installmentLimit === undefined)) {
      context.addIssue({ code: 'custom', path: ['installmentLimit'], message: 'Daily installment limit is required' })
    }
  })

export type LoanInput = z.infer<typeof loanSchema>
