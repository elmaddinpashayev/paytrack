import { z } from 'zod'
import { apiSuccess, requireAdmin } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError } from '../../../utils/finance'

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const input = querySchema.parse(getQuery(event))
    const [total, logs] = await prisma.$transaction([
      prisma.auditLog.count(),
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
        include: { actor: { select: { id: true, name: true, email: true } } },
      }),
    ])
    return apiSuccess(
      logs.map((log) => ({
        id: log.id,
        actor: log.actor,
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId,
        metadata: log.metadata,
        ip: log.ip,
        userAgent: log.userAgent,
        createdAt: log.createdAt.toISOString(),
      })),
      { total, page: input.page, pageSize: input.pageSize, totalPages: Math.ceil(total / input.pageSize) },
    )
  } catch (error) {
    handleServerError('admin:audit-logs:list', error)
  }
})
