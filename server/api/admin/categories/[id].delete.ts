import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAdmin } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError } from '../../../utils/finance'
import { writeAuditLog } from '../../../utils/audit'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAdmin(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const existing = await prisma.category.findFirst({
      where: { id, kind: 'SYSTEM', archivedAt: null },
      select: { id: true },
    })
    if (!existing) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    await prisma.category.update({
      where: { id },
      data: { isActive: false, archivedAt: new Date() },
    })
    await writeAuditLog(event, {
      actorId: auth.user.id,
      action: 'admin.category.archive',
      targetType: 'Category',
      targetId: id,
    })

    return apiSuccess({ deleted: true })
  } catch (error) {
    handleServerError('admin:categories:delete', error)
  }
})
