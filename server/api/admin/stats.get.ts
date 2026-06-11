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

  const [totalUsers, activeUsers, suspendedUsers, newThisMonth] =
    await prisma.$transaction([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { status: 'ACTIVE', deletedAt: null } }),
      prisma.user.count({ where: { status: 'SUSPENDED', deletedAt: null } }),
      prisma.user.count({
        where: { createdAt: { gte: monthStart }, deletedAt: null },
      }),
    ])

  return apiSuccess({ totalUsers, activeUsers, suspendedUsers, newThisMonth })
})
