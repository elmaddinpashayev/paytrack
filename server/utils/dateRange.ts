import { z } from 'zod'
import { getDateRangePreset } from '#shared/utils/finance'
import { toDateOnly } from './finance'

export const rangeQuerySchema = z.object({
  preset: z.enum(['today', 'week', 'month', 'lastMonth', 'year']).default('month'),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
})

export function resolveDateRange(query: z.infer<typeof rangeQuerySchema>) {
  if (query.dateFrom && query.dateTo) {
    const start = toDateOnly(query.dateFrom)
    const end = toDateOnly(query.dateTo)
    end.setUTCDate(end.getUTCDate() + 1)
    return { start, end }
  }
  return getDateRangePreset(query.preset)
}
