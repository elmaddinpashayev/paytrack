<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'
import { PAYMENT_METHOD_LABELS, TRANSACTION_TYPE_LABELS } from '#shared/utils/finance'

definePageMeta({ layout: 'app', middleware: 'auth' })
useHead({ title: 'Ana səhifə' })

interface Summary {
  monthExpense: string
  monthIncome: string
  balance: string
  expenseChangePercent: string | null
  dailyAverageExpense: string
  largestExpense: null | {
    id: string
    amount: string
    category: { name: string; icon: string; color: string }
    transactionDate: string
    note: string | null
  }
  monthlyBudget: string | null
  monthlyBudgetRemaining: string | null
}

interface Transaction {
  id: string
  type: 'EXPENSE' | 'INCOME'
  amount: string
  currency: string
  transactionDate: string
  note: string | null
  paymentMethod: keyof typeof PAYMENT_METHOD_LABELS | null
  category: { name: string; icon: string; color: string }
}

interface CategoryBreakdown {
  categoryId: string
  amount: string
  percent: number
  count: number
  category: { name: string; icon: string; color: string } | null
}

interface TrendRow {
  date: string
  expense: string
  income: string
}

const { user } = useAuth()
const [summaryRes, recentRes, breakdownRes, trendRes] = await Promise.all([
  useFetch<ApiSuccess<Summary>>('/api/dashboard/summary'),
  useFetch<ApiSuccess<Transaction[]>>('/api/dashboard/recent-transactions', { query: { limit: 5 } }),
  useFetch<ApiSuccess<CategoryBreakdown[]>>('/api/dashboard/category-breakdown', { query: { preset: 'month' } }),
  useFetch<ApiSuccess<TrendRow[]>>('/api/dashboard/trend', { query: { preset: 'month' } }),
])

const summary = computed(() => summaryRes.data.value?.data)
const recent = computed(() => recentRes.data.value?.data ?? [])
const breakdown = computed(() => breakdownRes.data.value?.data ?? [])
const trend = computed(() => trendRes.data.value?.data ?? [])
const pending = computed(
  () => summaryRes.pending.value || recentRes.pending.value || breakdownRes.pending.value || trendRes.pending.value,
)
const hasError = computed(
  () => summaryRes.error.value || recentRes.error.value || breakdownRes.error.value || trendRes.error.value,
)

const categoryChartItems = computed(() =>
  breakdown.value.map((item) => ({
    label: `${item.category?.name ?? 'Kateqoriya'} (${item.percent}%)`,
    value: Number(item.amount),
  })),
)

const trendChartItems = computed(() =>
  trend.value.map((item) => ({
    label: formatShortDate(item.date, user.value?.preference.timezone),
    value: Number(item.income),
    secondaryValue: Number(item.expense),
  })),
)

const cards = computed(() => [
  { label: 'Bu ayın xərci', value: formatMoney(summary.value?.monthExpense ?? 0), tone: 'expense' },
  { label: 'Bu ayın gəliri', value: formatMoney(summary.value?.monthIncome ?? 0), tone: 'income' },
  { label: 'Cari balans', value: formatMoney(summary.value?.balance ?? 0), tone: 'balance' },
  { label: 'Günlük orta xərc', value: formatMoney(summary.value?.dailyAverageExpense ?? 0), tone: 'expense' },
])
</script>

<template>
  <div class="grid gap-5">
    <header class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-sm text-pine-900/65 dark:text-sand-100/65">
          Salam, {{ user?.name }}
        </p>
        <h1 class="text-2xl font-bold tracking-normal">Maliyyə ana səhifəsi</h1>
      </div>
      <UiButton @click="navigateTo('/app/transactions/new')">
        + Yeni əməliyyat
      </UiButton>
    </header>

    <UiAlert v-if="hasError" variant="error">
      Məlumatlar yüklənmədi. Yenidən yoxlayın.
    </UiAlert>

    <div v-if="pending" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="i in 4" :key="i" class="h-28 animate-pulse rounded-2xl bg-sand-100 dark:bg-pine-900" />
    </div>

    <div v-else class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <UiCard v-for="card in cards" :key="card.label">
        <p class="text-sm text-pine-900/65 dark:text-sand-100/65">{{ card.label }}</p>
        <p
          class="mt-2 text-2xl font-bold tabular-nums"
          :class="card.tone === 'expense' ? 'text-nar-600 dark:text-red-300' : 'text-pine-700 dark:text-pine-200'"
        >
          {{ card.value }}
        </p>
      </UiCard>
    </div>

    <div class="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
      <UiCard>
        <div class="mb-4 flex items-center justify-between gap-3">
          <h2 class="font-semibold">Xərc və gəlir trendi</h2>
          <span class="text-sm text-pine-900/60 dark:text-sand-100/60">Bu ay</span>
        </div>
        <LazyFinanceBarChart
          :items="trendChartItems"
          value-label="Gəlir"
          secondary-label="Xərc"
        />
      </UiCard>

      <UiCard>
        <h2 class="mb-4 font-semibold">Bu ayın xülasəsi</h2>
        <dl class="grid gap-3 text-sm">
          <div class="flex justify-between gap-3">
            <dt>Keçən aya görə xərc dəyişikliyi</dt>
            <dd class="font-semibold">{{ summary?.expenseChangePercent ?? '0' }}%</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>Ən böyük xərc</dt>
            <dd class="text-right font-semibold">
              {{ summary?.largestExpense ? formatMoney(summary.largestExpense.amount) : '-' }}
            </dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>Aylıq büdcədən qalan</dt>
            <dd class="font-semibold">
              {{ summary?.monthlyBudgetRemaining ? formatMoney(summary.monthlyBudgetRemaining) : '-' }}
            </dd>
          </div>
        </dl>
      </UiCard>
    </div>

    <div class="grid gap-5 xl:grid-cols-2">
      <UiCard>
        <div class="mb-4 flex items-center justify-between gap-3">
          <h2 class="font-semibold">Kateqoriyalara görə xərclər</h2>
          <NuxtLink to="/app/reports" class="text-sm font-semibold text-pine-700 dark:text-pine-300">
            Ətraflı
          </NuxtLink>
        </div>
        <LazyFinanceBarChart :items="categoryChartItems" />
        <p v-if="breakdown.length > 0" class="mt-4 text-sm text-pine-900/70 dark:text-sand-100/70">
          Ən böyük xərc kateqoriyası: {{ breakdown[0]?.category?.name }}.
        </p>
      </UiCard>

      <UiCard>
        <div class="mb-4 flex items-center justify-between gap-3">
          <h2 class="font-semibold">Son əməliyyatlar</h2>
          <NuxtLink to="/app/transactions" class="text-sm font-semibold text-pine-700 dark:text-pine-300">
            Hamısına bax
          </NuxtLink>
        </div>

        <div v-if="recent.length === 0" class="rounded-xl border border-dashed border-sand-200 p-4 text-sm dark:border-pine-800">
          Hələ əməliyyat əlavə edilməyib.
          <NuxtLink to="/app/transactions/new" class="font-semibold text-pine-700 dark:text-pine-300">
            İlk əməliyyatını əlavə et
          </NuxtLink>
        </div>

        <ul v-else class="divide-y divide-sand-100 dark:divide-pine-800">
          <li v-for="transaction in recent" :key="transaction.id" class="flex items-center justify-between gap-3 py-3">
            <div class="min-w-0">
              <p class="truncate font-medium">
                {{ transaction.type === 'EXPENSE' ? 'Xərc' : 'Gəlir' }} · {{ transaction.category.name }}
              </p>
              <p class="truncate text-sm text-pine-900/60 dark:text-sand-100/60">
                {{ formatShortDate(transaction.transactionDate, user?.preference.timezone) }}
                <span v-if="transaction.note">· {{ transaction.note }}</span>
              </p>
            </div>
            <span
              class="shrink-0 text-sm font-bold tabular-nums"
              :class="transaction.type === 'EXPENSE' ? 'text-nar-600 dark:text-red-300' : 'text-pine-700 dark:text-pine-200'"
            >
              {{ transaction.type === 'EXPENSE' ? '-' : '+' }}{{ formatMoney(transaction.amount, transaction.currency) }}
            </span>
          </li>
        </ul>
      </UiCard>
    </div>
  </div>
</template>
