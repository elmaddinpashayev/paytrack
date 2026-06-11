<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'
import { PAYMENT_METHOD_LABELS, toDateInputValue } from '#shared/utils/finance'

type TransactionType = 'EXPENSE' | 'INCOME'
type PaymentMethod = keyof typeof PAYMENT_METHOD_LABELS

const props = withDefaults(
  defineProps<{
    initial?: {
      type?: TransactionType
      amount?: string
      currency?: string
      categoryId?: string
      transactionDate?: string
      note?: string | null
      paymentMethod?: PaymentMethod | null
    }
    submitLabel?: string
    compact?: boolean
    loading?: boolean
  }>(),
  { submitLabel: 'Yadda saxla', compact: false, loading: false },
)

const emit = defineEmits<{
  submit: [value: {
    type: TransactionType
    amount: string
    currency: string
    categoryId: string
    transactionDate: string
    note: string
    paymentMethod: PaymentMethod | null
  }]
}>()

interface Category {
  id: string
  name: string
  icon: string
  color: string
  flow: 'EXPENSE' | 'INCOME' | 'BOTH'
  isActive: boolean
}

const { user } = useAuth()
const showMore = ref(!props.compact)
const form = reactive({
  type: props.initial?.type ?? 'EXPENSE' as TransactionType,
  amount: props.initial?.amount ?? '',
  currency: props.initial?.currency ?? user.value?.preference.currency ?? 'AZN',
  categoryId: props.initial?.categoryId ?? '',
  transactionDate: props.initial?.transactionDate ?? toDateInputValue(),
  note: props.initial?.note ?? '',
  paymentMethod: props.initial?.paymentMethod ?? null as PaymentMethod | null,
})

const { data, pending, refresh } = await useFetch<ApiSuccess<Category[]>>('/api/categories', {
  query: computed(() => ({ type: form.type, activeOnly: true })),
})

watch(() => form.type, async () => {
  form.categoryId = ''
  await refresh()
})

const categories = computed(() => data.value?.data ?? [])

watch(categories, (items) => {
  if (!form.categoryId && items.length > 0) form.categoryId = items[0].id
}, { immediate: true })

function submit() {
  emit('submit', { ...form })
}
</script>

<template>
  <form class="grid gap-4" @submit.prevent="submit">
    <div class="grid grid-cols-2 rounded-xl bg-sand-100 p-1 dark:bg-pine-800">
      <button
        type="button"
        class="min-h-11 rounded-lg text-sm font-semibold"
        :class="form.type === 'EXPENSE' ? 'bg-white text-nar-600 shadow-sm dark:bg-pine-950' : 'text-pine-900/70 dark:text-sand-100/70'"
        @click="form.type = 'EXPENSE'"
      >
        Xərc
      </button>
      <button
        type="button"
        class="min-h-11 rounded-lg text-sm font-semibold"
        :class="form.type === 'INCOME' ? 'bg-white text-pine-700 shadow-sm dark:bg-pine-950 dark:text-pine-200' : 'text-pine-900/70 dark:text-sand-100/70'"
        @click="form.type = 'INCOME'"
      >
        Gəlir
      </button>
    </div>

    <UiInput
      id="transaction-amount"
      v-model="form.amount"
      label="Məbləğ"
      inputmode="decimal"
      placeholder="0,00"
      required
    />

    <label class="grid gap-1.5 text-sm font-medium">
      Kateqoriya
      <select
        v-model="form.categoryId"
        required
        class="min-h-12 rounded-xl border border-sand-200 bg-white px-4 text-base dark:border-pine-800 dark:bg-pine-900"
      >
        <option value="" disabled>
          {{ pending ? 'Yüklənir...' : 'Kateqoriya seçin' }}
        </option>
        <option v-for="category in categories" :key="category.id" :value="category.id">
          {{ category.name }}
        </option>
      </select>
    </label>

    <UiInput
      id="transaction-date"
      v-model="form.transactionDate"
      label="Tarix"
      type="date"
      required
    />

    <button
      v-if="compact"
      type="button"
      class="justify-self-start text-sm font-semibold text-pine-700 dark:text-pine-300"
      @click="showMore = !showMore"
    >
      {{ showMore ? 'Əlavə məlumatı gizlət' : 'Əlavə məlumat' }}
    </button>

    <div v-if="showMore" class="grid gap-4">
      <label class="grid gap-1.5 text-sm font-medium">
        Ödəniş üsulu
        <select
          v-model="form.paymentMethod"
          class="min-h-12 rounded-xl border border-sand-200 bg-white px-4 text-base dark:border-pine-800 dark:bg-pine-900"
        >
          <option :value="null">Seçilməyib</option>
          <option v-for="(label, key) in PAYMENT_METHOD_LABELS" :key="key" :value="key">
            {{ label }}
          </option>
        </select>
      </label>

      <label class="grid gap-1.5 text-sm font-medium">
        Qeyd
        <textarea
          v-model="form.note"
          maxlength="500"
          rows="3"
          class="rounded-xl border border-sand-200 bg-white px-4 py-3 text-base dark:border-pine-800 dark:bg-pine-900"
          placeholder="Qısa qeyd"
        />
        <span class="text-xs text-pine-900/60 dark:text-sand-100/60">{{ form.note.length }}/500</span>
      </label>
    </div>

    <UiButton type="submit" :loading="loading" block>
      {{ submitLabel }}
    </UiButton>
  </form>
</template>
