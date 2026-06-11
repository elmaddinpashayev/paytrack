import { ERROR_CODES } from '#shared/utils/api'
import { reportQuerySchema } from '#shared/validation/finance'
import { apiError, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError } from '../../utils/finance'
import { buildTransactionReportWhere, escapeCsvCell } from '../../utils/reporting'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const parsed = reportQuerySchema.safeParse(getQuery(event))
    if (!parsed.success) apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid')

    const transactions = await prisma.transaction.findMany({
      where: buildTransactionReportWhere(auth.user.id, parsed.data),
      orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
      include: { category: { select: { name: true } } },
    })

    const rows = [
      ['Tarix', 'Növ', 'Kateqoriya', 'Məbləğ', 'Valyuta', 'Ödəniş üsulu', 'Qeyd'],
      ...transactions.map((transaction) => [
        transaction.transactionDate.toISOString().slice(0, 10),
        transaction.type === 'EXPENSE' ? 'Xərc' : 'Gəlir',
        transaction.category.name,
        transaction.amount.toString(),
        transaction.currency,
        transaction.paymentMethod ?? '',
        transaction.note ?? '',
      ]),
    ]

    setHeader(event, 'content-type', 'text/csv; charset=utf-8')
    setHeader(event, 'content-disposition', 'attachment; filename="paytrack-export.csv"')
    return `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(';')).join('\n')}`
  } catch (error) {
    handleServerError('exports:csv', error)
  }
})
