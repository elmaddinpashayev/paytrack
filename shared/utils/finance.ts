export const PAYMENT_METHOD_LABELS = {
  CASH: 'Nağd',
  CARD: 'Bank kartı',
  BANK_TRANSFER: 'Bank köçürməsi',
  OTHER: 'Digər',
} as const

export const TRANSACTION_TYPE_LABELS = {
  EXPENSE: 'Xərc',
  INCOME: 'Gəlir',
} as const

export type BudgetStatus = 'SAFE' | 'WARNING' | 'EXCEEDED'

export function getBudgetStatus(spent: number, limit: number): BudgetStatus {
  if (limit <= 0) return 'SAFE'
  const percent = (spent / limit) * 100
  if (percent > 100) return 'EXCEEDED'
  if (percent >= 80) return 'WARNING'
  return 'SAFE'
}

export function getMonthRange(year: number, month: number) {
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0))
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0))
  return { start, end }
}

export function getDateRangePreset(
  preset: 'today' | 'week' | 'month' | 'lastMonth' | 'year',
  now = new Date(),
) {
  const end = new Date(now)
  end.setUTCHours(23, 59, 59, 999)

  if (preset === 'today') {
    const start = new Date(now)
    start.setUTCHours(0, 0, 0, 0)
    return { start, end }
  }

  if (preset === 'week') {
    const start = new Date(now)
    const day = start.getUTCDay() || 7
    start.setUTCDate(start.getUTCDate() - day + 1)
    start.setUTCHours(0, 0, 0, 0)
    return { start, end }
  }

  if (preset === 'lastMonth') {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))
    const lastMonthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    return { start, end: lastMonthEnd }
  }

  if (preset === 'year') {
    const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 1))
    return { start, end }
  }

  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  return { start, end }
}

export function toDateInputValue(date = new Date()) {
  return date.toISOString().slice(0, 10)
}
