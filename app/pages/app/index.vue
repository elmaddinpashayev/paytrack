<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'
import { PAYMENT_METHOD_LABELS, toDateInputValue } from '#shared/utils/finance'

interface Summary {
  monthExpense: string
  monthIncome: string
  balance: string
  todayExpense: string
  todayTransactionCount: number
  monthTransactionCount: number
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

interface Category {
  id: string
  name: string
  icon: string
  color: string
  flow: 'EXPENSE' | 'INCOME' | 'BOTH'
  isActive: boolean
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

definePageMeta({ layout: 'app', middleware: 'auth' })
useHead({ title: 'PayTrack' })

const { user } = useAuth()
const today = new Date()
const todayInput = toDateInputValue(today)
const dayLabel = new Intl.DateTimeFormat('az-Latn-AZ', {
  day: 'numeric',
  month: 'long',
  timeZone: user.value?.preference.timezone ?? 'Asia/Baku',
}).format(today)
const monthLabel = new Intl.DateTimeFormat('az-Latn-AZ', {
  month: 'long',
  year: 'numeric',
  timeZone: user.value?.preference.timezone ?? 'Asia/Baku',
}).format(today)

const [summaryRes, recentRes, breakdownRes, trendRes, categoryRes] = await Promise.all([
  useFetch<ApiSuccess<Summary>>('/api/dashboard/summary'),
  useFetch<ApiSuccess<Transaction[]>>('/api/dashboard/recent-transactions', { query: { limit: 8 } }),
  useFetch<ApiSuccess<CategoryBreakdown[]>>('/api/dashboard/category-breakdown', { query: { preset: 'month' } }),
  useFetch<ApiSuccess<TrendRow[]>>('/api/dashboard/trend', { query: { preset: 'month' } }),
  useFetch<ApiSuccess<Category[]>>('/api/categories', { query: { type: 'EXPENSE', activeOnly: true } }),
])

const summary = computed(() => summaryRes.data.value?.data)
const recent = computed(() => recentRes.data.value?.data ?? [])
const recentExpenses = computed(() => recent.value.filter((transaction) => transaction.type === 'EXPENSE'))
const todayExpenses = computed(() =>
  recentExpenses.value.filter((transaction) => transaction.transactionDate.slice(0, 10) === todayInput),
)
const breakdown = computed(() => breakdownRes.data.value?.data ?? [])
const trend = computed(() => trendRes.data.value?.data ?? [])
const categories = computed(() => categoryRes.data.value?.data ?? [])
const pending = computed(
  () => summaryRes.pending.value || recentRes.pending.value || breakdownRes.pending.value || trendRes.pending.value,
)
const hasError = computed(
  () => summaryRes.error.value || recentRes.error.value || breakdownRes.error.value || trendRes.error.value || categoryRes.error.value,
)

const quickExpense = reactive({
  amount: '',
  categoryId: '',
  note: '',
  transactionDate: todayInput,
})
const submitting = ref(false)
const formMessage = ref('')
const period = ref<'day' | 'month'>('day')
const activePanel = ref<'expenses' | 'stats'>('expenses')

watch(categories, (items) => {
  if (!quickExpense.categoryId && items.length > 0) quickExpense.categoryId = items[0].id
}, { immediate: true })

const visibleExpenses = computed(() => period.value === 'day' ? todayExpenses.value : recentExpenses.value)
const topCategory = computed(() => breakdown.value[0]?.category?.name ?? '-')
const heroAmount = computed(() => period.value === 'day' ? summary.value?.todayExpense : summary.value?.monthExpense)
const heroTitle = computed(() => period.value === 'day' ? 'Bugünkü xərc' : 'Bu ayın xərci')
const heroSubtitle = computed(() => period.value === 'day' ? dayLabel : monthLabel)
const heroCount = computed(() =>
  period.value === 'day' ? summary.value?.todayTransactionCount : summary.value?.monthTransactionCount,
)
const secondaryAmountLabel = computed(() => period.value === 'day' ? 'Bu ay' : 'Bu gün')
const secondaryAmount = computed(() => period.value === 'day' ? summary.value?.monthExpense : summary.value?.todayExpense)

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

function iconFor(name: string) {
  const normalized = name.toLowerCase()
  if (normalized.includes('market')) return '🛒'
  if (normalized.includes('nəqliyyat') || normalized.includes('neqliyyat')) return '🚇'
  if (normalized.includes('restoran') || normalized.includes('yemək')) return '🍽️'
  if (normalized.includes('kommunal')) return '🏠'
  if (normalized.includes('geyim')) return '👕'
  if (normalized.includes('sağlam') || normalized.includes('saglam')) return '💊'
  if (normalized.includes('əylən') || normalized.includes('eylen')) return '🎬'
  return '📦'
}

async function refreshDashboard() {
  await Promise.all([
    summaryRes.refresh(),
    recentRes.refresh(),
    breakdownRes.refresh(),
    trendRes.refresh(),
  ])
}

async function submitQuickExpense() {
  if (!quickExpense.amount || !quickExpense.categoryId) return

  submitting.value = true
  formMessage.value = ''

  try {
    await $fetch('/api/transactions', {
      method: 'POST',
      body: {
        type: 'EXPENSE',
        amount: quickExpense.amount,
        currency: user.value?.preference.currency ?? 'AZN',
        categoryId: quickExpense.categoryId,
        transactionDate: quickExpense.transactionDate,
        note: quickExpense.note,
        paymentMethod: null,
      },
    })
    quickExpense.amount = ''
    quickExpense.note = ''
    quickExpense.transactionDate = todayInput
    formMessage.value = 'Xərc əlavə edildi.'
    await refreshDashboard()
  } catch {
    formMessage.value = 'Xərc əlavə edilmədi. Məlumatları yoxlayın.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-5">
    <section class="rounded-[1.75rem] border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-blue-50 p-4 shadow-sm shadow-sky-100/70 sm:p-6 dark:border-sky-900/40 dark:from-sky-950/45 dark:via-slate-900 dark:to-blue-950/35">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p class="text-sm font-semibold text-sky-700 dark:text-sky-300">Salam, {{ user?.name }}</p>
          <h1 class="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">PayTrack ana ekranı</h1>
          <p class="mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Günlük xərcləri sürətli əlavə et, ay üzrə ümumi vəziyyətə rahat bax.
          </p>
        </div>

        <div class="grid grid-cols-2 rounded-2xl border border-sky-100 bg-white/75 p-1 text-sm font-bold shadow-sm dark:border-sky-900/50 dark:bg-slate-900/55">
          <button
            type="button"
            class="min-h-10 rounded-xl px-5 transition"
            :class="period === 'day' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-500 hover:text-sky-700 dark:text-slate-300'"
            @click="period = 'day'"
          >
            Gün
          </button>
          <button
            type="button"
            class="min-h-10 rounded-xl px-5 transition"
            :class="period === 'month' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-500 hover:text-sky-700 dark:text-slate-300'"
            @click="period = 'month'"
          >
            Ay
          </button>
        </div>
      </div>
    </section>

    <UiAlert v-if="hasError" variant="error">
      Məlumatlar yüklənmədi. Yenidən yoxlayın.
    </UiAlert>

    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div class="space-y-5">
        <section class="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/70 dark:border-sky-900/40 dark:bg-slate-900/70">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-black uppercase tracking-[0.22em] text-sky-600 dark:text-sky-300">{{ heroTitle }}</p>
              <p class="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl dark:text-white">
                {{ formatMoney(heroAmount ?? 0) }}
              </p>
              <p class="mt-2 text-sm font-medium capitalize text-slate-500 dark:text-slate-300">{{ heroSubtitle }}</p>
            </div>
            <div class="grid size-12 place-items-center rounded-2xl bg-sky-100 text-xl text-sky-700 dark:bg-sky-900/55 dark:text-sky-200">
              ₼
            </div>
          </div>

          <div class="mt-5 grid grid-cols-3 gap-3">
            <div class="rounded-2xl bg-sky-50 p-3 dark:bg-sky-950/35">
              <p class="text-xs text-slate-500 dark:text-slate-300">{{ secondaryAmountLabel }}</p>
              <p class="mt-1 text-sm font-black text-slate-900 dark:text-white">{{ formatMoney(secondaryAmount ?? 0) }}</p>
            </div>
            <div class="rounded-2xl bg-blue-50 p-3 dark:bg-blue-950/35">
              <p class="text-xs text-slate-500 dark:text-slate-300">Əməliyyat</p>
              <p class="mt-1 text-sm font-black text-slate-900 dark:text-white">{{ heroCount ?? 0 }}</p>
            </div>
            <div class="rounded-2xl bg-cyan-50 p-3 dark:bg-cyan-950/35">
              <p class="text-xs text-slate-500 dark:text-slate-300">Günlük orta</p>
              <p class="mt-1 text-sm font-black text-slate-900 dark:text-white">{{ formatMoney(summary?.dailyAverageExpense ?? 0) }}</p>
            </div>
          </div>
        </section>

        <form class="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/70 dark:border-sky-900/40 dark:bg-slate-900/70" @submit.prevent="submitQuickExpense">
          <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <label class="grid gap-2">
              <span class="text-sm font-bold text-slate-700 dark:text-slate-200">Məbləğ</span>
              <span class="flex min-h-14 items-center gap-2 rounded-2xl border border-sky-100 bg-sky-50/70 px-4 dark:border-sky-900/50 dark:bg-sky-950/25">
                <span class="text-xl font-black text-sky-500">₼</span>
                <input
                  v-model="quickExpense.amount"
                  inputmode="decimal"
                  required
                  class="min-w-0 flex-1 bg-transparent text-2xl font-black text-slate-950 outline-none placeholder:text-slate-300 dark:text-white dark:placeholder:text-slate-600"
                  placeholder="0.00"
                >
              </span>
            </label>
            <UiButton type="submit" :loading="submitting" class="min-h-14 rounded-2xl bg-sky-500 px-7 hover:bg-sky-600 active:bg-sky-700">
              + Əlavə et
            </UiButton>
          </div>

          <div class="mt-4 flex gap-2 overflow-x-auto pb-1">
            <button
              v-for="category in categories"
              :key="category.id"
              type="button"
              class="shrink-0 rounded-full border px-3 py-2 text-sm font-semibold transition"
              :class="quickExpense.categoryId === category.id
                ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                : 'border-sky-100 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-700 dark:border-sky-900/50 dark:bg-slate-950/20 dark:text-slate-300'"
              @click="quickExpense.categoryId = category.id"
            >
              <span class="mr-1.5">{{ iconFor(category.name) }}</span>{{ category.name }}
            </button>
          </div>

          <div class="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
            <input
              v-model="quickExpense.note"
              maxlength="500"
              class="min-h-12 rounded-2xl border border-sky-100 bg-white px-4 text-sm outline-none placeholder:text-slate-400 focus:border-sky-400 dark:border-sky-900/50 dark:bg-slate-950/20 dark:text-white"
              placeholder="Qeyd, məsələn: metro"
            >
            <input
              v-model="quickExpense.transactionDate"
              type="date"
              required
              class="min-h-12 rounded-2xl border border-sky-100 bg-white px-4 text-sm outline-none focus:border-sky-400 dark:border-sky-900/50 dark:bg-slate-950/20 dark:text-white"
            >
          </div>
          <p v-if="formMessage" class="mt-3 text-sm font-semibold" :class="formMessage.includes('edildi') ? 'text-sky-700 dark:text-sky-300' : 'text-nar-600 dark:text-red-300'">
            {{ formMessage }}
          </p>
        </form>

        <section class="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/70 dark:border-sky-900/40 dark:bg-slate-900/70">
          <div class="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 class="font-black text-slate-900 dark:text-white">{{ period === 'day' ? 'Bugünkü xərclər' : 'Son xərclər' }}</h2>
              <p class="text-sm text-slate-500 dark:text-slate-300">{{ period === 'day' ? 'Bu gün əlavə olunanlar' : 'Ən son əməliyyatlar' }}</p>
            </div>
            <NuxtLink to="/app/transactions" class="text-sm font-bold text-sky-700 dark:text-sky-300">Hamısı</NuxtLink>
          </div>

          <div v-if="pending" class="h-36 animate-pulse rounded-2xl bg-sky-50 dark:bg-sky-950/30" />
          <div v-else-if="visibleExpenses.length === 0" class="grid min-h-36 place-items-center rounded-2xl border border-dashed border-sky-200 bg-sky-50/60 text-center text-sm text-slate-500 dark:border-sky-900/60 dark:bg-sky-950/20 dark:text-slate-300">
            Hələ xərc əlavə edilməyib.
          </div>

          <ul v-else class="divide-y divide-sky-50 dark:divide-sky-950/60">
            <li v-for="transaction in visibleExpenses" :key="transaction.id" class="flex items-center justify-between gap-3 py-3">
              <div class="flex min-w-0 items-center gap-3">
                <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-sky-50 text-lg dark:bg-sky-950/35">
                  {{ iconFor(transaction.category.name) }}
                </span>
                <div class="min-w-0">
                  <p class="truncate font-bold text-slate-900 dark:text-white">{{ transaction.category.name }}</p>
                  <p class="truncate text-sm text-slate-500 dark:text-slate-300">
                    {{ formatShortDate(transaction.transactionDate, user?.preference.timezone) }}
                    <span v-if="transaction.note"> · {{ transaction.note }}</span>
                  </p>
                </div>
              </div>
              <span class="shrink-0 text-sm font-black tabular-nums text-slate-900 dark:text-white">
                -{{ formatMoney(transaction.amount, transaction.currency) }}
              </span>
            </li>
          </ul>
        </section>
      </div>

      <aside class="space-y-5">
        <section class="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/70 dark:border-sky-900/40 dark:bg-slate-900/70">
          <div class="mb-4 grid grid-cols-2 rounded-2xl bg-sky-50 p-1 text-sm font-bold dark:bg-sky-950/30">
            <button
              type="button"
              class="min-h-10 rounded-xl transition"
              :class="activePanel === 'expenses' ? 'bg-white text-sky-700 shadow-sm dark:bg-slate-900 dark:text-sky-300' : 'text-slate-500 dark:text-slate-300'"
              @click="activePanel = 'expenses'"
            >
              Xülasə
            </button>
            <button
              type="button"
              class="min-h-10 rounded-xl transition"
              :class="activePanel === 'stats' ? 'bg-white text-sky-700 shadow-sm dark:bg-slate-900 dark:text-sky-300' : 'text-slate-500 dark:text-slate-300'"
              @click="activePanel = 'stats'"
            >
              Statistika
            </button>
          </div>

          <dl v-if="activePanel === 'expenses'" class="grid gap-3 text-sm">
            <div class="flex justify-between gap-3 rounded-2xl bg-sky-50 p-3 dark:bg-sky-950/25">
              <dt class="text-slate-500 dark:text-slate-300">Gəlir</dt>
              <dd class="font-black text-slate-900 dark:text-white">{{ formatMoney(summary?.monthIncome ?? 0) }}</dd>
            </div>
            <div class="flex justify-between gap-3 rounded-2xl bg-sky-50 p-3 dark:bg-sky-950/25">
              <dt class="text-slate-500 dark:text-slate-300">Balans</dt>
              <dd class="font-black text-slate-900 dark:text-white">{{ formatMoney(summary?.balance ?? 0) }}</dd>
            </div>
            <div class="flex justify-between gap-3 rounded-2xl bg-sky-50 p-3 dark:bg-sky-950/25">
              <dt class="text-slate-500 dark:text-slate-300">Ən böyük kateqoriya</dt>
              <dd class="font-black text-slate-900 dark:text-white">{{ topCategory }}</dd>
            </div>
            <div class="flex justify-between gap-3 rounded-2xl bg-sky-50 p-3 dark:bg-sky-950/25">
              <dt class="text-slate-500 dark:text-slate-300">Büdcədən qalan</dt>
              <dd class="font-black text-slate-900 dark:text-white">{{ summary?.monthlyBudgetRemaining ? formatMoney(summary.monthlyBudgetRemaining) : '-' }}</dd>
            </div>
          </dl>

          <div v-else class="grid gap-5">
            <div>
              <h3 class="mb-3 text-sm font-black text-slate-900 dark:text-white">Trend</h3>
              <LazyFinanceBarChart :items="trendChartItems" value-label="Gəlir" secondary-label="Xərc" />
            </div>
            <div>
              <h3 class="mb-3 text-sm font-black text-slate-900 dark:text-white">Kateqoriyalar</h3>
              <LazyFinanceBarChart :items="categoryChartItems" />
            </div>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>
