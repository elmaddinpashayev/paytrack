import { z } from 'zod'
import { apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError, serializeTransaction } from '../../utils/finance'

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(10),
})

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const query = querySchema.parse(getQuery(event))
    const transactions = await prisma.transaction.findMany({
      where: { userId: auth.user.id, deletedAt: null },
      orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
      take: query.limit,
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true, flow: true, kind: true },
        },
      },
    })

    return apiSuccess(transactions.map(serializeTransaction))
  } catch (error) {
    handleServerError('dashboard:recent', error)
  }
})
