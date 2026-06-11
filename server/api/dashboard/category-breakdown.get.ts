import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { decimalToString, handleServerError } from '../../utils/finance'
import { rangeQuerySchema, resolveDateRange } from '../../utils/dateRange'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const parsed = rangeQuerySchema.safeParse(getQuery(event))
    if (!parsed.success) apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid')
    const range = resolveDateRange(parsed.data)

    const rows = await prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        userId: auth.user.id,
        deletedAt: null,
        type: 'EXPENSE',
        transactionDate: { gte: range.start, lt: range.end },
      },
      _sum: { amount: true },
      _count: { _all: true },
      orderBy: { _sum: { amount: 'desc' } },
    })

    const categories = await prisma.category.findMany({
      where: { id: { in: rows.map((row) => row.categoryId) } },
      select: { id: true, name: true, icon: true, color: true },
    })
    const categoryMap = new Map(categories.map((category) => [category.id, category]))
    const total = rows.reduce((sum, row) => sum + Number(row._sum.amount?.toString() ?? 0), 0)

    return apiSuccess(
      rows.map((row) => {
        const amount = Number(row._sum.amount?.toString() ?? 0)
        return {
          categoryId: row.categoryId,
          category: categoryMap.get(row.categoryId) ?? null,
          amount: decimalToString(row._sum.amount ?? 0),
          percent: total > 0 ? Number(((amount / total) * 100).toFixed(1)) : 0,
          count: row._count._all,
        }
      }),
      {
        total: total.toFixed(2),
        dateFrom: range.start.toISOString().slice(0, 10),
        dateTo: range.end.toISOString().slice(0, 10),
      },
    )
  } catch (error) {
    handleServerError('dashboard:category-breakdown', error)
  }
})
