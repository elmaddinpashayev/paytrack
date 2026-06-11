import { ERROR_CODES } from '#shared/utils/api'
import { categoryUpdateSchema } from '#shared/validation/finance'
import { apiError, apiSuccess, requireAuth, validateBody } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError, serializeCategory } from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const existing = await prisma.category.findFirst({
      where: { id, kind: 'PERSONAL', userId: auth.user.id, archivedAt: null },
    })
    if (!existing) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const input = await validateBody(event, categoryUpdateSchema)
    const category = await prisma.category.update({
      where: { id },
      data: input,
    })

    return apiSuccess(serializeCategory(category))
  } catch (error) {
    handleServerError('categories:update', error)
  }
})
