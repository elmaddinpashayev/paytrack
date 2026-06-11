import { z } from 'zod'
import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAdmin, validateBody } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError } from '../../../utils/finance'
import { writeAuditLog } from '../../../utils/audit'

const updateUserSchema = z.object({
  role: z.enum(['USER', 'ADMIN']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DEACTIVATED']).optional(),
})

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAdmin(event)
    const id = getRouterParam(event, 'id')
    if (!id) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    const input = await validateBody(event, updateUserSchema)
    const existing = await prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, role: true, status: true },
    })
    if (!existing) apiError(404, ERROR_CODES.NOT_FOUND, 'errors.notFound')

    if (existing.role === 'ADMIN' && input.role === 'USER') {
      const adminCount = await prisma.user.count({
        where: { role: 'ADMIN', status: 'ACTIVE', deletedAt: null },
      })
      if (adminCount <= 1) {
        apiError(422, ERROR_CODES.VALIDATION_ERROR, 'admin.lastAdminProtected')
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data: input,
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
    })

    await writeAuditLog(event, {
      actorId: auth.user.id,
      action: 'admin.user.update',
      targetType: 'User',
      targetId: id,
      metadata: { role: input.role, status: input.status },
    })

    return apiSuccess({ ...user, createdAt: user.createdAt.toISOString() })
  } catch (error) {
    handleServerError('admin:users:update', error)
  }
})
