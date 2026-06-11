import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError } from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const existing = await prisma.category.findFirst({
      where: { id, kind: 'PERSONAL', userId: auth.user.id, archivedAt: null },
      select: { id: true },
    })
    if (!existing) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    await prisma.category.update({
      where: { id },
      data: { isActive: false, archivedAt: new Date() },
    })

    return apiSuccess({ deleted: true })
  } catch (error) {
    handleServerError('categories:delete', error)
  }
})
