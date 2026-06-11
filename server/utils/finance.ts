import type { Prisma } from '@prisma/client'
import { ERROR_CODES } from '#shared/utils/api'
import { apiError } from './apiHelpers'
import { prisma } from './prisma'

export function toDateOnly(value: string) {
  return new Date(`${value}T00:00:00.000Z`)
}

export function decimalToString(value: Prisma.Decimal | number | string) {
  return value.toString()
}

export function serializeCategory(category: {
  id: string
  kind: string
  userId: string | null
  name: string
  slug: string | null
  icon: string
  color: string
  flow: string
  sortOrder: number
  isActive: boolean
  archivedAt: Date | null
  createdAt: Date
  updatedAt: Date
}) {
  return {
    ...category,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
    archivedAt: category.archivedAt?.toISOString() ?? null,
  }
}

export function serializeTransaction(transaction: {
  id: string
  type: string
  amount: Prisma.Decimal
  currency: string
  categoryId: string
  category?: {
    id: string
    name: string
    icon: string
    color: string
    flow: string
    kind: string
  }
  transactionDate: Date
  transactionTime?: string | null
  note: string | null
  paymentMethod: string | null
  createdAt: Date
  updatedAt: Date
}) {
  return {
    ...transaction,
    amount: decimalToString(transaction.amount),
    transactionDate: transaction.transactionDate.toISOString().slice(0, 10),
    createdAt: transaction.createdAt.toISOString(),
    updatedAt: transaction.updatedAt.toISOString(),
  }
}

export async function assertCategoryAvailable(
  userId: string,
  categoryId: string,
  type?: 'EXPENSE' | 'INCOME',
) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      archivedAt: null,
      OR: [{ kind: 'SYSTEM' }, { kind: 'PERSONAL', userId }],
    },
  })

  if (!category) {
    apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.categoryInvalid', {
      categoryId: 'validation.categoryInvalid',
    })
  }

  if (!category.isActive) {
    apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.categoryInactive', {
      categoryId: 'validation.categoryInactive',
    })
  }

  if (type && category.flow !== 'BOTH' && category.flow !== type) {
    apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.categoryFlowInvalid', {
      categoryId: 'validation.categoryFlowInvalid',
    })
  }

  return category
}

export function handleServerError(scope: string, error: unknown): never {
  if (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    typeof error.statusCode === 'number'
  ) {
    throw error
  }

  if (error instanceof Error) {
    console.error(`[${scope}] unexpected error`, {
      name: error.name,
      message: error.message.replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted-postgres-url]'),
    })
  } else {
    console.error(`[${scope}] unexpected non-error`, { type: typeof error })
  }

  apiError(500, ERROR_CODES.INTERNAL_ERROR, 'errors.internal')
}
