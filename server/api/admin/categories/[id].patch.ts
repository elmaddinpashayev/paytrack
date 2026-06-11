import { ERROR_CODES } from '#shared/utils/api'
import { categoryUpdateSchema } from '#shared/validation/finance'
import { apiError, apiSuccess, requireAdmin, validateBody } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError, serializeCategory } from '../../../utils/finance'
import { writeAuditLog } from '../../../utils/audit'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAdmin(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const existing = await prisma.category.findFirst({
      where: { id, kind: 'SYSTEM', archivedAt: null },
    })
    if (!existing) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const input = await validateBody(event, categoryUpdateSchema)
    const category = await prisma.category.update({ where: { id }, data: input })

    await writeAuditLog(event, {
      actorId: auth.user.id,
      action: 'admin.category.update',
      targetType: 'Category',
      targetId: id,
      metadata: { changed: Object.keys(input) },
    })

    return apiSuccess(serializeCategory(category))
  } catch (error) {
    handleServerError('admin:categories:update', error)
  }
})
