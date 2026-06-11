import { Prisma } from '@prisma/client'
import { ERROR_CODES } from '#shared/utils/api'
import { transactionUpdateSchema } from '#shared/validation/finance'
import { apiError, apiSuccess, requireAuth, validateBody } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import {
  assertCategoryAvailable,
  handleServerError,
  serializeTransaction,
  toDateOnly,
} from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const existing = await prisma.transaction.findFirst({
      where: { id, userId: auth.user.id, deletedAt: null },
    })
    if (!existing) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const input = await validateBody(event, transactionUpdateSchema)
    const nextType = input.type ?? existing.type
    const nextCategoryId = input.categoryId ?? existing.categoryId
    if (input.categoryId || input.type) {
      await assertCategoryAvailable(auth.user.id, nextCategoryId, nextType)
    }

    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        type: input.type,
        amount: input.amount ? new Prisma.Decimal(input.amount) : undefined,
        currency: input.currency,
        categoryId: input.categoryId,
        transactionDate: input.transactionDate ? toDateOnly(input.transactionDate) : undefined,
        note: input.note === undefined ? undefined : input.note || null,
        paymentMethod:
          input.paymentMethod === undefined ? undefined : input.paymentMethod || null,
      },
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true, flow: true, kind: true },
        },
      },
    })

    return apiSuccess(serializeTransaction(transaction))
  } catch (error) {
    handleServerError('transactions:update', error)
  }
})
