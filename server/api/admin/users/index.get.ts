import { z } from 'zod'
import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAdmin } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError } from '../../../utils/finance'

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DEACTIVATED']).optional(),
})

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const parsed = querySchema.safeParse(getQuery(event))
    if (!parsed.success) apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid')
    const input = parsed.data

    const where = {
      deletedAt: null,
      ...(input.role ? { role: input.role } : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(input.search
        ? {
            OR: [
              { name: { contains: input.search, mode: 'insensitive' as const } },
              { email: { contains: input.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    }

    const [total, users] = await prisma.$transaction([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
        },
      }),
    ])

    return apiSuccess(
      users.map((user) => ({
        ...user,
        lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
        createdAt: user.createdAt.toISOString(),
      })),
      { total, page: input.page, pageSize: input.pageSize, totalPages: Math.ceil(total / input.pageSize) },
    )
  } catch (error) {
    handleServerError('admin:users:list', error)
  }
})
