import { ERROR_CODES } from '#shared/utils/api'
import { reportQuerySchema } from '#shared/validation/finance'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError, serializeTransaction } from '../../utils/finance'
import { buildTransactionReportWhere } from '../../utils/reporting'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const parsed = reportQuerySchema.safeParse(getQuery(event))
    if (!parsed.success) apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid')

    const [transactions, categories, budgets] = await prisma.$transaction([
      prisma.transaction.findMany({
        where: buildTransactionReportWhere(auth.user.id, parsed.data),
        orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
        include: {
          category: {
            select: { id: true, name: true, icon: true, color: true, flow: true, kind: true },
          },
        },
      }),
      prisma.category.findMany({
        where: { OR: [{ kind: 'SYSTEM' }, { kind: 'PERSONAL', userId: auth.user.id }] },
      }),
      prisma.budget.findMany({ where: { userId: auth.user.id } }),
    ])

    return apiSuccess({
      exportedAt: new Date().toISOString(),
      transactions: transactions.map(serializeTransaction),
      categories: categories.map((category) => ({
        ...category,
        createdAt: category.createdAt.toISOString(),
        updatedAt: category.updatedAt.toISOString(),
        archivedAt: category.archivedAt?.toISOString() ?? null,
      })),
      budgets: budgets.map((budget) => ({
        ...budget,
        amount: budget.amount.toString(),
        createdAt: budget.createdAt.toISOString(),
        updatedAt: budget.updatedAt.toISOString(),
      })),
    })
  } catch (error) {
    handleServerError('exports:json', error)
  }
})
