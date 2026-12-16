import { z } from 'zod'
import { format, parseISO, isValid } from 'date-fns'
import { today } from './tickets'

const quantity = z.string().trim().min(1).pipe(z.coerce.number().int().min(0).max(100000))
const price = z
  .string()
  .trim()
  .min(1)
  .pipe(
    z.coerce
      .number()
      .min(0)
      .max(100000)
      .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.000001, 'Use at most two decimal places.'),
  )
const date = z.string().refine((value) => {
  const parsed = parseISO(value)
  return isValid(parsed) && format(parsed, 'yyyy-MM-dd') === value
}, 'Enter a valid event date.')

export const eventSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter an event name.').max(120),
    description: z.string().trim().min(1, 'Enter a description.').max(2500),
    location: z.string().trim().min(1, 'Enter a location.').max(200),
    date,
    adultQty: quantity,
    adultPrice: price,
    seniorQty: quantity,
    seniorPrice: price,
    childQty: quantity,
    childPrice: price,
    studentQty: quantity,
    studentPrice: price,
    disabledQty: quantity,
    disabledPrice: price,
    kidsFree: z.enum(['Y', 'N']),
    freeAge: z.string().optional(),
    action: z.enum(['publish', 'draft']),
  })
  .superRefine((data, ctx) => {
    if (
      data.kidsFree === 'Y' &&
      (!data.freeAge || !/^\d+$/.test(data.freeAge) || Number(data.freeAge) > 17)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['freeAge'],
        message: 'Enter a child age from 0 to 17.',
      })
    }
    if (data.action === 'publish' && data.date <= today()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['date'],
        message: 'Event date must be at least one day in the future to publish.',
      })
    }
    if (
      data.action === 'publish' &&
      data.adultQty + data.seniorQty + data.childQty + data.studentQty + data.disabledQty === 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['action'],
        message: 'Set at least one ticket quantity before publishing.',
      })
    }
  })
