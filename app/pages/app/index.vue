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
  recentExpenses.value.filter((transaction) => transaction.transactionDate.slice(0, 10) === quickExpense.transactionDate),
)
const visibleExpenses = computed(() => period.value === 'day' ? todayExpenses.value : recentExpenses.value)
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
  transactionDate: toDateInputValue(),
})
const submitting = ref(false)
const formMessage = ref('')
const period = ref<'day' | 'month'>('day')
const activeTab = ref<'expenses' | 'stats'>('expenses')

watch(categories, (items) => {
  if (!quickExpense.categoryId && items.length > 0) quickExpense.categoryId = items[0].id
}, { immediate: true })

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

const topCategory = computed(() => breakdown.value[0]?.category?.name ?? '-')
const heroAmount = computed(() =>
  period.value === 'day' ? summary.value?.todayExpense : summary.value?.monthExpense,
)
const heroTitle = computed(() => period.value === 'day' ? 'Bu günün xərci' : 'Bu ayın xərci')
const heroCount = computed(() =>
  period.value === 'day' ? summary.value?.todayTransactionCount : summary.value?.monthTransactionCount,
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
    quickExpense.transactionDate = toDateInputValue()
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
  <div class="mx-auto grid w-full max-w-[350px] gap-3 overflow-hidden pb-4">
    <UiAlert v-if="hasError" variant="error">
      Məlumatlar yüklənmədi. Yenidən yoxlayın.
    </UiAlert>
    <div v-else class="rounded-xl border border-amber-200/80 bg-amber-50/80 px-3 py-2 text-xs leading-5 text-amber-900 dark:border-amber-700/40 dark:bg-amber-900/20 dark:text-amber-100">
      Diqqət: bu mühitdə məlumat daimi yadda saxlanmaya bilər.
    </div>

    <section class="overflow-hidden rounded-[1.25rem] bg-[radial-gradient(circle_at_88%_28%,rgba(194,64,47,0.2),transparent_34%),linear-gradient(135deg,#fbf5e9,#e9dcca)] p-4 text-pine-900 shadow-lg shadow-pine-950/10 dark:bg-[radial-gradient(circle_at_88%_28%,rgba(194,64,47,0.18),transparent_34%),linear-gradient(135deg,#2b3029,#3b3229)] dark:text-sand-50">
      <div class="mb-4 grid grid-cols-2 rounded-xl border border-pine-900/10 bg-white/50 p-1 dark:border-white/10 dark:bg-white/10">
        <button
          type="button"
          class="min-h-9 rounded-lg text-xs font-black transition"
          :class="period === 'day' ? 'bg-white text-pine-900 shadow-sm dark:text-pine-950' : 'text-pine-900/55 dark:text-white/60'"
          @click="period = 'day'"
        >
          Gün
        </button>
        <button
          type="button"
          class="min-h-9 rounded-lg text-xs font-black transition"
          :class="period === 'month' ? 'bg-white text-pine-900 shadow-sm dark:text-pine-950' : 'text-pine-900/55 dark:text-white/60'"
          @click="period = 'month'"
        >
          Ay
        </button>
      </div>

      <div class="grid gap-3">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-[0.26em] text-pine-900/55 dark:text-sand-100/60">{{ heroTitle }}</p>
          <p class="mt-4 font-serif text-4xl font-black leading-none tabular-nums">
            {{ formatMoney(heroAmount ?? 0) }}
          </p>
        </div>
        <div v-if="period === 'month'" class="flex items-center justify-between gap-2">
          <button class="grid size-9 place-items-center rounded-lg border border-pine-900/10 bg-white/30 text-lg dark:border-white/15 dark:bg-white/10" type="button" aria-label="Əvvəlki ay">
            ‹
          </button>
          <p class="min-w-0 flex-1 text-center text-sm font-black capitalize">{{ monthLabel }}</p>
          <button class="grid size-9 place-items-center rounded-lg border border-pine-900/10 bg-white/20 text-lg text-pine-900/35 dark:border-white/10 dark:bg-white/5 dark:text-white/40" type="button" aria-label="Növbəti ay">
            ›
          </button>
        </div>
        <p v-else class="justify-self-start rounded-lg border border-pine-900/10 bg-white/35 px-3 py-1.5 text-xs font-black capitalize text-pine-900/65 dark:border-white/10 dark:bg-white/10 dark:text-white/75">
          {{ dayLabel }}
        </p>
      </div>

      <div class="mt-5 grid grid-cols-3 gap-2 text-xs">
        <div>
          <p class="text-pine-900/55 dark:text-sand-100/60">{{ period === 'day' ? 'Bu ay' : 'Bu gün' }}</p>
          <p class="mt-1 font-black tabular-nums">
            {{ formatMoney(period === 'day' ? summary?.monthExpense ?? 0 : summary?.todayExpense ?? 0) }}
          </p>
        </div>
        <div>
          <p class="text-pine-900/55 dark:text-sand-100/60">Əməliyyat</p>
          <p class="mt-1 font-black tabular-nums">{{ heroCount ?? 0 }}</p>
        </div>
        <div>
          <p class="text-pine-900/55 dark:text-sand-100/60">Günlük orta</p>
          <p class="mt-1 font-black tabular-nums">{{ formatMoney(summary?.dailyAverageExpense ?? 0) }}</p>
        </div>
      </div>
    </section>

    <form class="rounded-[1.25rem] border border-sand-200/80 bg-white/90 p-4 shadow-lg shadow-pine-950/10 backdrop-blur dark:border-pine-700/70 dark:bg-pine-800/50" @submit.prevent="submitQuickExpense">
      <div class="grid gap-3">
        <label class="block">
          <span class="sr-only">Məbləğ</span>
          <span class="flex items-center gap-2 border-b border-sand-200 pb-2.5 dark:border-pine-700">
            <span class="font-serif text-3xl text-pine-900/30 dark:text-sand-100/35">₼</span>
            <input
              v-model="quickExpense.amount"
              inputmode="decimal"
              required
              class="min-w-0 flex-1 bg-transparent font-serif text-3xl font-black text-pine-900 outline-none placeholder:text-pine-900/20 dark:text-sand-50 dark:placeholder:text-sand-100/25"
              placeholder="0.00"
            >
          </span>
        </label>
        <UiButton type="submit" :loading="submitting" block class="min-h-12 rounded-xl px-6 text-sm shadow-md shadow-pine-700/10">
          + Əlavə et
        </UiButton>
      </div>

      <div class="mt-4 flex flex-wrap gap-1.5">
        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          class="rounded-full border px-3 py-1.5 text-xs font-semibold transition"
          :class="quickExpense.categoryId === category.id
            ? 'border-pine-600 bg-pine-600 text-white shadow-sm dark:border-pine-300 dark:bg-pine-300 dark:text-pine-950'
            : 'border-sand-200 bg-sand-50 text-pine-900/75 hover:border-pine-300 dark:border-pine-700 dark:bg-pine-900/35 dark:text-sand-100/80'"
          @click="quickExpense.categoryId = category.id"
        >
          <span class="mr-2">{{ iconFor(category.name) }}</span>{{ category.name }}
        </button>
      </div>

      <div class="mt-4 grid gap-2.5">
        <input
          v-model="quickExpense.note"
          maxlength="500"
          class="min-h-11 rounded-xl border border-sand-200 bg-sand-50 px-3 text-sm outline-none placeholder:text-pine-900/35 focus:border-pine-500 dark:border-pine-700 dark:bg-pine-900/35 dark:placeholder:text-sand-100/35"
          placeholder="Qeyd (istəyə bağlı), məsələn: metro"
        >
        <input
          v-model="quickExpense.transactionDate"
          type="date"
          required
          class="min-h-11 rounded-xl border border-sand-200 bg-sand-50 px-3 text-sm outline-none focus:border-pine-500 dark:border-pine-700 dark:bg-pine-900/35"
        >
      </div>
      <p v-if="formMessage" class="mt-3 text-sm font-semibold" :class="formMessage.includes('edildi') ? 'text-pine-700 dark:text-pine-200' : 'text-nar-600 dark:text-red-300'">
        {{ formMessage }}
      </p>
    </form>

    <div class="grid grid-cols-2 rounded-xl bg-sand-100 p-1 dark:bg-pine-800/70">
      <button
        type="button"
        class="min-h-10 rounded-lg text-xs font-black transition"
        :class="activeTab === 'expenses' ? 'bg-white text-pine-900 shadow-sm dark:bg-pine-700 dark:text-sand-50' : 'text-pine-900/55 dark:text-sand-100/55'"
        @click="activeTab = 'expenses'"
      >
        Xərclər
      </button>
      <button
        type="button"
        class="min-h-10 rounded-lg text-xs font-black transition"
        :class="activeTab === 'stats' ? 'bg-white text-pine-900 shadow-sm dark:bg-pine-700 dark:text-sand-50' : 'text-pine-900/55 dark:text-sand-100/55'"
        @click="activeTab = 'stats'"
      >
        Statistika
      </button>
    </div>

    <section v-if="pending" class="h-44 animate-pulse rounded-[1.25rem] bg-sand-100 dark:bg-pine-800/70" />

    <section v-else-if="activeTab === 'expenses'" class="rounded-[1.25rem] border border-sand-200/80 bg-white/80 p-4 shadow-sm dark:border-pine-700/70 dark:bg-pine-800/50">
      <div class="mb-4 flex items-center justify-between gap-3">
        <h2 class="font-black">{{ period === 'day' ? 'Bugünkü xərclər' : 'Son xərclər' }}</h2>
        <NuxtLink to="/app/transactions" class="text-sm font-bold text-pine-700 dark:text-pine-300">Hamısına bax</NuxtLink>
      </div>

      <div v-if="visibleExpenses.length === 0" class="grid min-h-36 place-items-center rounded-xl border border-dashed border-sand-200 text-center text-xs text-pine-900/60 dark:border-pine-700 dark:text-sand-100/60">
        Hələ əməliyyat əlavə edilməyib.
      </div>

      <ul v-else class="divide-y divide-sand-100 dark:divide-pine-800">
        <li v-for="transaction in visibleExpenses" :key="transaction.id" class="flex items-center justify-between gap-3 py-3">
          <div class="flex min-w-0 items-center gap-3">
            <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-sand-100 text-lg dark:bg-pine-950/60">
              {{ iconFor(transaction.category.name) }}
            </span>
            <div class="min-w-0">
              <p class="truncate font-bold">{{ transaction.category.name }}</p>
              <p class="truncate text-sm text-pine-900/55 dark:text-sand-100/55">
                {{ formatShortDate(transaction.transactionDate, user?.preference.timezone) }}
                <span v-if="transaction.note"> · {{ transaction.note }}</span>
              </p>
            </div>
          </div>
          <span
            class="shrink-0 text-sm font-black tabular-nums"
            :class="transaction.type === 'EXPENSE' ? 'text-nar-600 dark:text-red-300' : 'text-pine-700 dark:text-pine-200'"
          >
            {{ transaction.type === 'EXPENSE' ? '-' : '+' }}{{ formatMoney(transaction.amount, transaction.currency) }}
          </span>
        </li>
      </ul>
    </section>

    <section v-else class="grid gap-5">
      <UiCard>
        <div class="mb-4 flex items-center justify-between gap-3">
          <h2 class="font-black">Xərc və gəlir trendi</h2>
          <span class="text-sm text-pine-900/60 dark:text-sand-100/60">Bu ay</span>
        </div>
        <LazyFinanceBarChart :items="trendChartItems" value-label="Gəlir" secondary-label="Xərc" />
      </UiCard>

      <UiCard>
        <h2 class="mb-4 font-black">Bu ayın xülasəsi</h2>
        <dl class="grid gap-3 text-sm">
          <div class="flex justify-between gap-3">
            <dt>Gəlir</dt>
            <dd class="font-black">{{ formatMoney(summary?.monthIncome ?? 0) }}</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>Balans</dt>
            <dd class="font-black">{{ formatMoney(summary?.balance ?? 0) }}</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>Keçən aya görə xərc dəyişikliyi</dt>
            <dd class="font-black">{{ summary?.expenseChangePercent ?? '0' }}%</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>Ən böyük xərc</dt>
            <dd class="font-black">{{ summary?.largestExpense ? formatMoney(summary.largestExpense.amount) : '-' }}</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>Ən böyük kateqoriya</dt>
            <dd class="font-black">{{ topCategory }}</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt>Aylıq büdcədən qalan</dt>
            <dd class="font-black">{{ summary?.monthlyBudgetRemaining ? formatMoney(summary.monthlyBudgetRemaining) : '-' }}</dd>
          </div>
        </dl>
      </UiCard>

      <UiCard>
        <h2 class="mb-4 font-black">Kateqoriyalara görə xərclər</h2>
        <LazyFinanceBarChart :items="categoryChartItems" />
      </UiCard>
    </section>
  </div>
</template>
