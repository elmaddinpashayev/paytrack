import { Prisma } from '@prisma/client'
import { ERROR_CODES } from '#shared/utils/api'
import { budgetCreateSchema } from '#shared/validation/finance'
import { apiError, apiSuccess, requireAuth, validateBody } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { assertCategoryAvailable, handleServerError } from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const input = await validateBody(event, budgetCreateSchema)

    if (input.categoryId) {
      await assertCategoryAvailable(auth.user.id, input.categoryId, 'EXPENSE')
    }

    const existing = await prisma.budget.findFirst({
      where: {
        userId: auth.user.id,
        year: input.year,
        month: input.month,
        categoryId: input.categoryId ?? null,
      },
    })
    if (existing) {
      apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.budgetExists', {
        budget: 'validation.budgetExists',
      })
    }

    const budget = await prisma.budget.create({
      data: {
        userId: auth.user.id,
        year: input.year,
        month: input.month,
        categoryId: input.categoryId ?? null,
        amount: new Prisma.Decimal(input.amount),
      },
    })

    setResponseStatus(event, 201)
    return apiSuccess({
      ...budget,
      amount: budget.amount.toString(),
      createdAt: budget.createdAt.toISOString(),
      updatedAt: budget.updatedAt.toISOString(),
    })
  } catch (error) {
    handleServerError('budgets:create', error)
  }
})
