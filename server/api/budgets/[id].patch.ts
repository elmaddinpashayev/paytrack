import { Prisma } from '@prisma/client'
import { ERROR_CODES } from '#shared/utils/api'
import { budgetUpdateSchema } from '#shared/validation/finance'
import { apiError, apiSuccess, requireAuth, validateBody } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { assertCategoryAvailable, handleServerError } from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const existing = await prisma.budget.findFirst({
      where: { id, userId: auth.user.id },
    })
    if (!existing) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const input = await validateBody(event, budgetUpdateSchema)
    if (input.categoryId) {
      await assertCategoryAvailable(auth.user.id, input.categoryId, 'EXPENSE')
    }

    const budget = await prisma.budget.update({
      where: { id },
      data: {
        year: input.year,
        month: input.month,
        categoryId: input.categoryId === undefined ? undefined : input.categoryId || null,
        amount: input.amount ? new Prisma.Decimal(input.amount) : undefined,
      },
    })

    return apiSuccess({
      ...budget,
      amount: budget.amount.toString(),
      createdAt: budget.createdAt.toISOString(),
      updatedAt: budget.updatedAt.toISOString(),
    })
  } catch (error) {
    handleServerError('budgets:update', error)
  }
})
