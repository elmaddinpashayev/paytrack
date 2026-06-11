import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError } from '../../utils/finance'
import { rangeQuerySchema, resolveDateRange } from '../../utils/dateRange'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const parsed = rangeQuerySchema.safeParse(getQuery(event))
    if (!parsed.success) apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid')
    const range = resolveDateRange(parsed.data)

    const rows = await prisma.transaction.groupBy({
      by: ['transactionDate', 'type'],
      where: {
        userId: auth.user.id,
        deletedAt: null,
        transactionDate: { gte: range.start, lt: range.end },
      },
      _sum: { amount: true },
      orderBy: { transactionDate: 'asc' },
    })

    const buckets = new Map<string, { date: string; expense: number; income: number }>()
    for (const row of rows) {
      const date = row.transactionDate.toISOString().slice(0, 10)
      const current = buckets.get(date) ?? { date, expense: 0, income: 0 }
      if (row.type === 'EXPENSE') current.expense += Number(row._sum.amount?.toString() ?? 0)
      if (row.type === 'INCOME') current.income += Number(row._sum.amount?.toString() ?? 0)
      buckets.set(date, current)
    }

    return apiSuccess(Array.from(buckets.values()).map((row) => ({
      date: row.date,
      expense: row.expense.toFixed(2),
      income: row.income.toFixed(2),
    })))
  } catch (error) {
    handleServerError('dashboard:trend', error)
  }
})
