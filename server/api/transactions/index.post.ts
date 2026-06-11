import { Prisma } from '@prisma/client'
import { transactionCreateSchema } from '#shared/validation/finance'
import { apiSuccess, requireAuth, validateBody } from '../../utils/apiHelpers'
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
    const input = await validateBody(event, transactionCreateSchema)
    await assertCategoryAvailable(auth.user.id, input.categoryId, input.type)

    const transaction = await prisma.transaction.create({
      data: {
        userId: auth.user.id,
        type: input.type,
        amount: new Prisma.Decimal(input.amount),
        currency: input.currency,
        categoryId: input.categoryId,
        transactionDate: toDateOnly(input.transactionDate),
        note: input.note || null,
        paymentMethod: input.paymentMethod || null,
      },
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true, flow: true, kind: true },
        },
      },
    })

    setResponseStatus(event, 201)
    return apiSuccess(serializeTransaction(transaction))
  } catch (error) {
    handleServerError('transactions:create', error)
  }
})
