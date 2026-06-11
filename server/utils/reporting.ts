import { Prisma } from '@prisma/client'
import type { z } from 'zod'
import type { reportQuerySchema } from '#shared/validation/finance'
import { toDateOnly } from './finance'

export function buildTransactionReportWhere(
  userId: string,
  input: z.infer<typeof reportQuerySchema>,
): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = { userId, deletedAt: null }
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
  return where
}

export function escapeCsvCell(value: unknown) {
  const text = String(value ?? '')
  if (/[",\n\r;]/.test(text)) return `"${text.replace(/"/g, '""')}"`
  return text
}
