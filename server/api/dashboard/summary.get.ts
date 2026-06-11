import { Prisma } from '@prisma/client'
import { getMonthRange } from '#shared/utils/finance'
import { apiSuccess, requireAuth } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { decimalToString, handleServerError } from '../../utils/finance'

function sumToNumber(value: Prisma.Decimal | null | undefined) {
  return value ? Number(value.toString()) : 0
}

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const now = new Date()
    const thisMonth = getMonthRange(now.getUTCFullYear(), now.getUTCMonth() + 1)
    const todayStart = new Date(now)
    todayStart.setUTCHours(0, 0, 0, 0)
    const todayEnd = new Date(now)
    todayEnd.setUTCHours(23, 59, 59, 999)
    const lastMonthDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))
    const lastMonth = getMonthRange(
      lastMonthDate.getUTCFullYear(),
      lastMonthDate.getUTCMonth() + 1,
    )

    const baseWhere = { userId: auth.user.id, deletedAt: null }
    const [
      monthExpense,
      monthIncome,
      lastMonthExpense,
      allIncome,
      allExpense,
      todayExpense,
      todayTransactionCount,
      monthTransactionCount,
      largestExpense,
      monthlyBudget,
    ] = await prisma.$transaction([
      prisma.transaction.aggregate({
        where: {
          ...baseWhere,
          type: 'EXPENSE',
          transactionDate: { gte: thisMonth.start, lt: thisMonth.end },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          ...baseWhere,
          type: 'INCOME',
          transactionDate: { gte: thisMonth.start, lt: thisMonth.end },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          ...baseWhere,
          type: 'EXPENSE',
          transactionDate: { gte: lastMonth.start, lt: lastMonth.end },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { ...baseWhere, type: 'INCOME' },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { ...baseWhere, type: 'EXPENSE' },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          ...baseWhere,
          type: 'EXPENSE',
          transactionDate: { gte: todayStart, lte: todayEnd },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.count({
        where: {
          ...baseWhere,
          transactionDate: { gte: todayStart, lte: todayEnd },
        },
      }),
      prisma.transaction.count({
        where: {
          ...baseWhere,
          transactionDate: { gte: thisMonth.start, lt: thisMonth.end },
        },
      }),
      prisma.transaction.findFirst({
        where: {
          ...baseWhere,
          type: 'EXPENSE',
          transactionDate: { gte: thisMonth.start, lt: thisMonth.end },
        },
        orderBy: { amount: 'desc' },
        include: { category: { select: { name: true, icon: true, color: true } } },
      }),
      prisma.budget.findFirst({
        where: {
          userId: auth.user.id,
          year: now.getUTCFullYear(),
          month: now.getUTCMonth() + 1,
          categoryId: null,
        },
      }),
    ])

    const expense = sumToNumber(monthExpense._sum.amount)
    const income = sumToNumber(monthIncome._sum.amount)
    const previousExpense = sumToNumber(lastMonthExpense._sum.amount)
    const allBalance = sumToNumber(allIncome._sum.amount) - sumToNumber(allExpense._sum.amount)
    const daysPassed = Math.max(1, now.getUTCDate())
    const budgetAmount = monthlyBudget ? Number(monthlyBudget.amount.toString()) : 0

    return apiSuccess({
      monthExpense: expense.toFixed(2),
      monthIncome: income.toFixed(2),
      balance: allBalance.toFixed(2),
      todayExpense: sumToNumber(todayExpense._sum.amount).toFixed(2),
      todayTransactionCount,
      monthTransactionCount,
      expenseChangePercent:
        previousExpense > 0
          ? (((expense - previousExpense) / previousExpense) * 100).toFixed(1)
          : null,
      dailyAverageExpense: (expense / daysPassed).toFixed(2),
      largestExpense: largestExpense
        ? {
            id: largestExpense.id,
            amount: decimalToString(largestExpense.amount),
            category: largestExpense.category,
            transactionDate: largestExpense.transactionDate.toISOString().slice(0, 10),
            note: largestExpense.note,
          }
        : null,
      monthlyBudget: budgetAmount ? budgetAmount.toFixed(2) : null,
      monthlyBudgetRemaining: budgetAmount ? (budgetAmount - expense).toFixed(2) : null,
    })
  } catch (error) {
    handleServerError('dashboard:summary', error)
  }
})
