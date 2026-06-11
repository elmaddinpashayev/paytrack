import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError } from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const existing = await prisma.transaction.findFirst({
      where: { id, userId: auth.user.id, deletedAt: null },
      select: { id: true },
    })
    if (!existing) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    await prisma.transaction.update({
      where: { id },
      data: { deletedAt: new Date() },
    })

    return apiSuccess({ deleted: true })
  } catch (error) {
    handleServerError('transactions:delete', error)
  }
})
