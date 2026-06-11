import { prisma } from '../../utils/prisma'
import { apiSuccess, requireAdmin } from '../../utils/apiHelpers'

/**
 * Admin dashboard üçün ümumi platforma statistikası.
 * İstifadəçilərin fərdi maliyyə detalları heç vaxt qaytarılmır.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const monthStart = new Date()
  monthStart.setUTCDate(1)
  monthStart.setUTCHours(0, 0, 0, 0)

  const [totalUsers, activeUsers, suspendedUsers, newThisMonth, transactionCount, recentUsers, recentAuditLogs] =
    await prisma.$transaction([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { status: 'ACTIVE', deletedAt: null } }),
      prisma.user.count({ where: { status: 'SUSPENDED', deletedAt: null } }),
      prisma.user.count({
        where: { createdAt: { gte: monthStart }, deletedAt: null },
      }),
      prisma.transaction.count({ where: { deletedAt: null } }),
      prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { actor: { select: { id: true, name: true, email: true } } },
      }),
    ])

  return apiSuccess({
    totalUsers,
    activeUsers,
    suspendedUsers,
    newThisMonth,
    transactionCount,
    recentUsers: recentUsers.map((user) => ({
      ...user,
      createdAt: user.createdAt.toISOString(),
    })),
    recentAuditLogs: recentAuditLogs.map((log) => ({
      id: log.id,
      actor: log.actor,
      action: log.action,
      targetType: log.targetType,
      targetId: log.targetId,
      createdAt: log.createdAt.toISOString(),
    })),
  })
})
