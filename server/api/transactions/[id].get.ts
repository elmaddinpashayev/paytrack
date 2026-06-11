import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError, serializeTransaction } from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const transaction = await prisma.transaction.findFirst({
      where: { id, userId: auth.user.id, deletedAt: null },
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true, flow: true, kind: true },
        },
      },
    })

    if (!transaction) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')
    return apiSuccess(serializeTransaction(transaction))
  } catch (error) {
    handleServerError('transactions:get', error)
  }
})
