import { z } from 'zod'
import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError, serializeCategory } from '../../utils/finance'

const querySchema = z.object({
  type: z.enum(['EXPENSE', 'INCOME']).optional(),
  activeOnly: z.coerce.boolean().default(false),
})

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const parsed = querySchema.safeParse(getQuery(event))
    if (!parsed.success) {
      apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid')
    }

    const where = {
      archivedAt: null,
      ...(parsed.data.activeOnly ? { isActive: true } : {}),
      ...(parsed.data.type
        ? { flow: { in: [parsed.data.type, 'BOTH'] } }
        : {}),
      OR: [{ kind: 'SYSTEM' as const }, { kind: 'PERSONAL' as const, userId: auth.user.id }],
    }

    const categories = await prisma.category.findMany({
      where,
      orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    })

    return apiSuccess(categories.map(serializeCategory))
  } catch (error) {
    handleServerError('categories:list', error)
  }
})
