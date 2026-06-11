<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'
import { PAYMENT_METHOD_LABELS, TRANSACTION_TYPE_LABELS } from '#shared/utils/finance'

definePageMeta({ layout: 'app', middleware: 'auth' })
useHead({ title: 'Əməliyyatlar' })

type TransactionType = keyof typeof TRANSACTION_TYPE_LABELS
type PaymentMethod = keyof typeof PAYMENT_METHOD_LABELS

interface Category {
  id: string
  name: string
  flow: 'EXPENSE' | 'INCOME' | 'BOTH'
}

interface Transaction {
  id: string
  type: TransactionType
  amount: string
  currency: string
  categoryId: string
  transactionDate: string
  note: string | null
  paymentMethod: PaymentMethod | null
  category: { name: string; color: string; icon: string }
}

interface Meta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

const { user } = useAuth()
const searchInput = ref('')
const filters = reactive({
  page: 1,
  pageSize: 10,
  search: '',
  type: '',
  categoryId: '',
  dateFrom: '',
  dateTo: '',
  amountMin: '',
  amountMax: '',
  paymentMethod: '',
  sort: 'newest',
})

let searchTimer: ReturnType<typeof setTimeout> | null = null
watch(searchInput, (value) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    filters.search = value
    filters.page = 1
  }, 350)
})

const query = computed(() => {
  const clean: Record<string, string | number> = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '') clean[key] = value
  }
  return clean
})

const { data, pending, error, refresh } = await useFetch<ApiSuccess<Transaction[], Meta>>('/api/transactions', {
  query,
})
const { data: categoryRes } = await useFetch<ApiSuccess<Category[]>>('/api/categories')

const transactions = computed(() => data.value?.data ?? [])
const meta = computed(() => data.value?.meta)
const categories = computed(() => categoryRes.value?.data ?? [])

watch(query, () => refresh())

async function removeTransaction(transaction: Transaction) {
  if (!confirm(`${transaction.category.name} əməliyyatını silmək istəyirsiniz?`)) return
  await $fetch(`/api/transactions/${transaction.id}`, { method: 'DELETE' })
  await refresh()
}

async function duplicateTransaction(transaction: Transaction) {
  await $fetch('/api/transactions', {
    method: 'POST',
    body: {
      type: transaction.type,
      amount: transaction.amount,
      currency: transaction.currency,
      categoryId: transaction.categoryId,
      transactionDate: transaction.transactionDate,
      note: transaction.note ? `${transaction.note} (dublikat)` : 'Dublikat',
      paymentMethod: transaction.paymentMethod,
    },
  })
  await refresh()
}
</script>

<template>
  <div class="grid gap-5">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold">Əməliyyatlar</h1>
        <p class="text-sm text-pine-900/65 dark:text-sand-100/65">
          Gəlir və xərclərinizi axtarın, filtrləyin və idarə edin.
        </p>
      </div>
      <UiButton @click="navigateTo('/app/transactions/new')">+ Yeni əməliyyat</UiButton>
    </header>

    <UiCard>
      <div class="grid gap-3 md:grid-cols-4">
        <UiInput id="search" v-model="searchInput" label="Axtarış" inputmode="search" placeholder="Qeyd və ya kateqoriya" />
        <label class="grid gap-1.5 text-sm font-medium">
          Növ
          <select v-model="filters.type" class="min-h-12 rounded-xl border border-sand-200 bg-white px-3 dark:border-pine-800 dark:bg-pine-900" @change="filters.page = 1">
            <option value="">Hamısı</option>
            <option value="EXPENSE">Xərc</option>
            <option value="INCOME">Gəlir</option>
          </select>
        </label>
        <label class="grid gap-1.5 text-sm font-medium">
          Kateqoriya
          <select v-model="filters.categoryId" class="min-h-12 rounded-xl border border-sand-200 bg-white px-3 dark:border-pine-800 dark:bg-pine-900" @change="filters.page = 1">
            <option value="">Hamısı</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
          </select>
        </label>
        <label class="grid gap-1.5 text-sm font-medium">
          Sıralama
          <select v-model="filters.sort" class="min-h-12 rounded-xl border border-sand-200 bg-white px-3 dark:border-pine-800 dark:bg-pine-900" @change="filters.page = 1">
            <option value="newest">Ən yenidən köhnəyə</option>
            <option value="oldest">Ən köhnədən yeniyə</option>
            <option value="amountDesc">Böyük məbləğdən kiçiyə</option>
            <option value="amountAsc">Kiçik məbləğdən böyüyə</option>
          </select>
        </label>
        <UiInput id="date-from" v-model="filters.dateFrom" label="Başlanğıc" type="date" />
        <UiInput id="date-to" v-model="filters.dateTo" label="Son" type="date" />
        <UiInput id="amount-min" v-model="filters.amountMin" label="Minimum məbləğ" inputmode="decimal" />
        <UiInput id="amount-max" v-model="filters.amountMax" label="Maksimum məbləğ" inputmode="decimal" />
        <label class="grid gap-1.5 text-sm font-medium">
          Ödəniş üsulu
          <select v-model="filters.paymentMethod" class="min-h-12 rounded-xl border border-sand-200 bg-white px-3 dark:border-pine-800 dark:bg-pine-900" @change="filters.page = 1">
            <option value="">Hamısı</option>
            <option v-for="(label, key) in PAYMENT_METHOD_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
        </label>
      </div>
    </UiCard>

    <UiAlert v-if="error" variant="error">Əməliyyatlar yüklənmədi.</UiAlert>

    <div v-if="pending" class="grid gap-3">
      <div v-for="i in 4" :key="i" class="h-20 animate-pulse rounded-2xl bg-sand-100 dark:bg-pine-900" />
    </div>

    <UiCard v-else-if="transactions.length === 0">
      <div class="grid gap-3 text-center">
        <h2 class="font-semibold">Hələ əməliyyat əlavə edilməyib</h2>
        <p class="text-sm text-pine-900/65 dark:text-sand-100/65">İlk əməliyyatını əlavə et və dashboard statistikası dərhal yenilənsin.</p>
        <UiButton @click="navigateTo('/app/transactions/new')">İlk əməliyyatını əlavə et</UiButton>
      </div>
    </UiCard>

    <div v-else class="grid gap-3">
      <article
        v-for="transaction in transactions"
        :key="transaction.id"
        class="rounded-2xl border border-sand-200 bg-white p-4 dark:border-pine-800 dark:bg-pine-900"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="font-semibold">
              {{ TRANSACTION_TYPE_LABELS[transaction.type] }} · {{ transaction.category.name }}
            </p>
            <p class="mt-1 text-sm text-pine-900/65 dark:text-sand-100/65">
              {{ formatDate(transaction.transactionDate, user?.preference.timezone) }}
              <span v-if="transaction.paymentMethod">· {{ PAYMENT_METHOD_LABELS[transaction.paymentMethod] }}</span>
            </p>
            <p v-if="transaction.note" class="mt-2 truncate text-sm">{{ transaction.note }}</p>
          </div>
          <p
            class="shrink-0 text-right font-bold tabular-nums"
            :class="transaction.type === 'EXPENSE' ? 'text-nar-600 dark:text-red-300' : 'text-pine-700 dark:text-pine-200'"
          >
            {{ transaction.type === 'EXPENSE' ? '-' : '+' }}{{ formatMoney(transaction.amount, transaction.currency) }}
          </p>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <UiButton variant="secondary" @click="navigateTo(`/app/transactions/${transaction.id}`)">Detala bax</UiButton>
          <UiButton variant="secondary" @click="navigateTo(`/app/transactions/${transaction.id}/edit`)">Redaktə et</UiButton>
          <UiButton variant="ghost" @click="duplicateTransaction(transaction)">Dublikat yarat</UiButton>
          <UiButton variant="danger" @click="removeTransaction(transaction)">Sil</UiButton>
        </div>
      </article>
    </div>

    <div v-if="meta && meta.totalPages > 1" class="flex items-center justify-between gap-3">
      <UiButton variant="secondary" :loading="pending" :disabled="filters.page <= 1" @click="filters.page--">Əvvəlki</UiButton>
      <span class="text-sm">Səhifə {{ meta.page }} / {{ meta.totalPages }}</span>
      <UiButton variant="secondary" :loading="pending" :disabled="filters.page >= meta.totalPages" @click="filters.page++">Növbəti</UiButton>
    </div>
  </div>
</template>
