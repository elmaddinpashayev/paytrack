import { Prisma } from '@prisma/client'
import { transactionQuerySchema } from '#shared/validation/finance'
import { ERROR_CODES } from '#shared/utils/api'
import { apiError, apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError, serializeTransaction, toDateOnly } from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const query = transactionQuerySchema.safeParse(getQuery(event))
    if (!query.success) {
      const fields: Record<string, string> = {}
      for (const issue of query.error.issues) {
        const path = issue.path.join('.')
        if (path) fields[path] = issue.message
      }
      apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid', fields)
    }

    const input = query.data
    const where: Prisma.TransactionWhereInput = {
      userId: auth.user.id,
      deletedAt: null,
    }

    if (input.type) where.type = input.type
    if (input.categoryId) where.categoryId = input.categoryId
    if (input.paymentMethod) where.paymentMethod = input.paymentMethod
    if (input.dateFrom || input.dateTo) {
      where.transactionDate = {}
      if (input.dateFrom) where.transactionDate.gte = toDateOnly(input.dateFrom)
      if (input.dateTo) {
        const end = toDateOnly(input.dateTo)
        end.setUTCDate(end.getUTCDate() + 1)
        where.transactionDate.lt = end
      }
    }
    if (input.amountMin !== undefined || input.amountMax !== undefined) {
      where.amount = {}
      if (input.amountMin !== undefined) where.amount.gte = new Prisma.Decimal(input.amountMin)
      if (input.amountMax !== undefined) where.amount.lte = new Prisma.Decimal(input.amountMax)
    }
    if (input.search) {
      where.OR = [
        { note: { contains: input.search, mode: 'insensitive' } },
        { category: { name: { contains: input.search, mode: 'insensitive' } } },
      ]
    }

    const orderBy =
      input.sort === 'oldest'
        ? [{ transactionDate: 'asc' as const }, { createdAt: 'asc' as const }]
        : input.sort === 'amountDesc'
          ? [{ amount: 'desc' as const }, { transactionDate: 'desc' as const }]
          : input.sort === 'amountAsc'
            ? [{ amount: 'asc' as const }, { transactionDate: 'desc' as const }]
            : [{ transactionDate: 'desc' as const }, { createdAt: 'desc' as const }]

    const skip = (input.page - 1) * input.pageSize
    const [total, transactions] = await prisma.$transaction([
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where,
        orderBy,
        skip,
        take: input.pageSize,
        include: {
          category: {
            select: { id: true, name: true, icon: true, color: true, flow: true, kind: true },
          },
        },
      }),
    ])

    return apiSuccess(transactions.map(serializeTransaction), {
      page: input.page,
      pageSize: input.pageSize,
      total,
      totalPages: Math.ceil(total / input.pageSize),
    })
  } catch (error) {
    handleServerError('transactions:list', error)
  }
})
