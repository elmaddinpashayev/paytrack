import { z } from 'zod'

export const transactionTypeSchema = z.enum(['EXPENSE', 'INCOME'])
export const categoryFlowSchema = z.enum(['EXPENSE', 'INCOME', 'BOTH'])
export const paymentMethodSchema = z.enum([
  'CASH',
  'CARD',
  'BANK_TRANSFER',
  'OTHER',
])

export const amountSchema = z
  .union([z.string(), z.number()])
  .transform((value) => String(value).replace(',', '.').trim())
  .refine((value) => /^\d+(\.\d{1,2})?$/.test(value), 'validation.amountInvalid')
  .refine((value) => Number(value) > 0, 'validation.amountPositive')
  .refine((value) => Number(value) <= 999999999.99, 'validation.amountMax')

export const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'validation.dateInvalid')
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime()), {
    message: 'validation.dateInvalid',
  })

export const transactionCreateSchema = z.object({
  type: transactionTypeSchema.default('EXPENSE'),
  amount: amountSchema,
  currency: z.string().trim().min(3).max(3).default('AZN'),
  categoryId: z.string().min(1),
  transactionDate: dateOnlySchema,
  note: z.string().trim().max(500, 'validation.noteMax').optional().nullable(),
  paymentMethod: paymentMethodSchema.optional().nullable(),
})

export const transactionUpdateSchema = transactionCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'validation.genericInvalid',
)

export const transactionQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  type: transactionTypeSchema.optional(),
  categoryId: z.string().optional(),
  dateFrom: dateOnlySchema.optional(),
  dateTo: dateOnlySchema.optional(),
  amountMin: z.coerce.number().min(0).optional(),
  amountMax: z.coerce.number().min(0).optional(),
  paymentMethod: paymentMethodSchema.optional(),
  sort: z
    .enum(['newest', 'oldest', 'amountDesc', 'amountAsc'])
    .default('newest'),
})

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(2, 'validation.categoryNameRequired').max(80),
  icon: z.string().trim().min(1).max(40).default('circle'),
  color: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/).default('#2e7d63'),
  flow: categoryFlowSchema.default('EXPENSE'),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
})

export const categoryUpdateSchema = categoryCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'validation.genericInvalid',
)

export const budgetCreateSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  month: z.coerce.number().int().min(1).max(12),
  categoryId: z.string().optional().nullable(),
  amount: amountSchema,
})

export const budgetUpdateSchema = budgetCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'validation.genericInvalid',
)

export const reportQuerySchema = z.object({
  dateFrom: dateOnlySchema.optional(),
  dateTo: dateOnlySchema.optional(),
  type: transactionTypeSchema.optional(),
  categoryId: z.string().optional(),
  paymentMethod: paymentMethodSchema.optional(),
})

export type TransactionCreateInput = z.infer<typeof transactionCreateSchema>
export type TransactionUpdateInput = z.infer<typeof transactionUpdateSchema>
export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>
export type BudgetCreateInput = z.infer<typeof budgetCreateSchema>
