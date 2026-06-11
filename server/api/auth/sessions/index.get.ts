import { prisma } from '../../../utils/prisma'
import { apiSuccess, requireAuth } from '../../../utils/apiHelpers'

/** Cari istifadəçinin aktiv sessiyalarının siyahısı. */
export default defineEventHandler(async (event) => {
  const auth = requireAuth(event)

  const sessions = await prisma.session.findMany({
    where: { userId: auth.user.id, expiresAt: { gt: new Date() } },
    orderBy: { lastUsedAt: 'desc' },
    select: {
      id: true,
      userAgent: true,
      lastUsedAt: true,
      createdAt: true,
    },
  })

  return apiSuccess(
    sessions.map((s) => ({
      id: s.id,
      userAgent: s.userAgent,
      lastUsedAt: s.lastUsedAt.toISOString(),
      createdAt: s.createdAt.toISOString(),
      current: s.id === auth.session.id,
    })),
  )
})
