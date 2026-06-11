import { ERROR_CODES } from '#shared/utils/api'
import { reportQuerySchema } from '#shared/validation/finance'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError } from '../../utils/finance'
import { buildTransactionReportWhere } from '../../utils/reporting'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const parsed = reportQuerySchema.safeParse(getQuery(event))
    if (!parsed.success) apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid')
    const where = buildTransactionReportWhere(auth.user.id, parsed.data)

    const [byType, byCategory, largestExpenses, count] = await prisma.$transaction([
      prisma.transaction.groupBy({
        by: ['type'],
        where,
        _sum: { amount: true },
        _count: { _all: true },
      }),
      prisma.transaction.groupBy({
        by: ['categoryId', 'type'],
        where,
        _sum: { amount: true },
        _count: { _all: true },
        orderBy: { _sum: { amount: 'desc' } },
      }),
      prisma.transaction.findMany({
        where: { ...where, type: 'EXPENSE' },
        orderBy: { amount: 'desc' },
        take: 10,
        include: { category: { select: { id: true, name: true, icon: true, color: true } } },
      }),
      prisma.transaction.count({ where }),
    ])

    const categories = await prisma.category.findMany({
      where: { id: { in: byCategory.map((row) => row.categoryId) } },
      select: { id: true, name: true, icon: true, color: true },
    })
    const categoryMap = new Map(categories.map((category) => [category.id, category]))

    return apiSuccess({
      count,
      totals: {
        expense:
          byType.find((row) => row.type === 'EXPENSE')?._sum.amount?.toString() ?? '0.00',
        income: byType.find((row) => row.type === 'INCOME')?._sum.amount?.toString() ?? '0.00',
      },
      categoryBreakdown: byCategory.map((row) => ({
        categoryId: row.categoryId,
        type: row.type,
        category: categoryMap.get(row.categoryId) ?? null,
        amount: row._sum.amount?.toString() ?? '0.00',
        count: row._count._all,
      })),
      largestExpenses: largestExpenses.map((row) => ({
        id: row.id,
        amount: row.amount.toString(),
        currency: row.currency,
        category: row.category,
        transactionDate: row.transactionDate.toISOString().slice(0, 10),
        note: row.note,
      })),
    })
  } catch (error) {
    handleServerError('reports:get', error)
  }
})
