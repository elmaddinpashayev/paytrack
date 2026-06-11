import { z } from 'zod'
import { getBudgetStatus, getMonthRange } from '#shared/utils/finance'
import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError } from '../../utils/finance'

const querySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
})

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const parsed = querySchema.safeParse(getQuery(event))
    if (!parsed.success) apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid')

    const now = new Date()
    const year = parsed.data.year ?? now.getUTCFullYear()
    const month = parsed.data.month ?? now.getUTCMonth() + 1
    const range = getMonthRange(year, month)

    const [budgets, expensesByCategory, totalExpense] = await prisma.$transaction([
      prisma.budget.findMany({
        where: { userId: auth.user.id, year, month },
        orderBy: [{ categoryId: 'asc' }, { createdAt: 'asc' }],
        include: { category: { select: { id: true, name: true, icon: true, color: true } } },
      }),
      prisma.transaction.groupBy({
        by: ['categoryId'],
        where: {
          userId: auth.user.id,
          deletedAt: null,
          type: 'EXPENSE',
          transactionDate: { gte: range.start, lt: range.end },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          userId: auth.user.id,
          deletedAt: null,
          type: 'EXPENSE',
          transactionDate: { gte: range.start, lt: range.end },
        },
        _sum: { amount: true },
      }),
    ])

    const categorySpent = new Map(
      expensesByCategory.map((row) => [
        row.categoryId,
        Number(row._sum.amount?.toString() ?? 0),
      ]),
    )
    const totalSpent = Number(totalExpense._sum.amount?.toString() ?? 0)

    return apiSuccess(
      budgets.map((budget) => {
        const amount = Number(budget.amount.toString())
        const spent = budget.categoryId ? categorySpent.get(budget.categoryId) ?? 0 : totalSpent
        const remaining = amount - spent
        const percent = amount > 0 ? Math.round((spent / amount) * 100) : 0
        return {
          id: budget.id,
          year: budget.year,
          month: budget.month,
          categoryId: budget.categoryId,
          category: budget.category,
          amount: amount.toFixed(2),
          spent: spent.toFixed(2),
          remaining: remaining.toFixed(2),
          percent,
          status: getBudgetStatus(spent, amount),
          createdAt: budget.createdAt.toISOString(),
          updatedAt: budget.updatedAt.toISOString(),
        }
      }),
      { year, month },
    )
  } catch (error) {
    handleServerError('budgets:list', error)
  }
})
