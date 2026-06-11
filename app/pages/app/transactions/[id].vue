<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'
import { PAYMENT_METHOD_LABELS, TRANSACTION_TYPE_LABELS } from '#shared/utils/finance'

definePageMeta({ layout: 'app', middleware: 'auth' })

const route = useRoute()
const { user } = useAuth()
const { data, pending, error } = await useFetch<ApiSuccess<{
  id: string
  type: keyof typeof TRANSACTION_TYPE_LABELS
  amount: string
  currency: string
  transactionDate: string
  note: string | null
  paymentMethod: keyof typeof PAYMENT_METHOD_LABELS | null
  category: { name: string; color: string; icon: string }
}>>(`/api/transactions/${route.params.id}`)

const transaction = computed(() => data.value?.data)
useHead({ title: 'Əməliyyat detalı' })
</script>

<template>
  <div class="mx-auto grid max-w-2xl gap-5">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Əməliyyat detalı</h1>
        <p class="text-sm text-pine-900/65 dark:text-sand-100/65">Yalnız sizə aid əməliyyat göstərilir.</p>
      </div>
      <UiButton variant="secondary" @click="navigateTo('/app/transactions')">Geri</UiButton>
    </header>

    <UiAlert v-if="error" variant="error">Əməliyyat tapılmadı.</UiAlert>
    <div v-else-if="pending" class="h-64 animate-pulse rounded-2xl bg-sand-100 dark:bg-pine-900" />

    <UiCard v-else-if="transaction">
      <dl class="grid gap-4">
        <div class="flex justify-between gap-3">
          <dt>Növ</dt>
          <dd class="font-semibold">{{ TRANSACTION_TYPE_LABELS[transaction.type] }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>Kateqoriya</dt>
          <dd class="font-semibold">{{ transaction.category.name }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>Məbləğ</dt>
          <dd class="font-bold tabular-nums">{{ formatMoney(transaction.amount, transaction.currency) }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>Tarix</dt>
          <dd>{{ formatDate(transaction.transactionDate, user?.preference.timezone) }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>Ödəniş üsulu</dt>
          <dd>{{ transaction.paymentMethod ? PAYMENT_METHOD_LABELS[transaction.paymentMethod] : '-' }}</dd>
        </div>
        <div>
          <dt>Qeyd</dt>
          <dd class="mt-1 rounded-xl bg-sand-100 p-3 dark:bg-pine-800">{{ transaction.note || '-' }}</dd>
        </div>
      </dl>
      <div class="mt-5 flex flex-wrap gap-2">
        <UiButton @click="navigateTo(`/app/transactions/${transaction.id}/edit`)">Redaktə et</UiButton>
        <UiButton variant="secondary" @click="navigateTo('/app/transactions/new')">Yeni əməliyyat</UiButton>
      </div>
    </UiCard>
  </div>
</template>
