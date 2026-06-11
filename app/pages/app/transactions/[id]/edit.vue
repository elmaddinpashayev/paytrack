<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'

definePageMeta({ layout: 'app', middleware: 'auth' })
useHead({ title: 'Əməliyyatı redaktə et' })

const route = useRoute()
const loading = ref(false)
const error = ref('')
const { data, pending } = await useFetch<ApiSuccess<{
  id: string
  type: 'EXPENSE' | 'INCOME'
  amount: string
  currency: string
  categoryId: string
  transactionDate: string
  note: string | null
  paymentMethod: 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'OTHER' | null
}>>(`/api/transactions/${route.params.id}`)

const transaction = computed(() => data.value?.data)

async function submit(input: Record<string, unknown>) {
  loading.value = true
  error.value = ''
  try {
    await $fetch(`/api/transactions/${route.params.id}`, {
      method: 'PATCH',
      body: input,
    })
    await navigateTo(`/app/transactions/${route.params.id}`)
  } catch {
    error.value = 'Əməliyyat yenilənmədi. Məlumatları yoxlayın.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mx-auto grid max-w-2xl gap-5">
    <header>
      <h1 class="text-2xl font-bold">Əməliyyatı redaktə et</h1>
    </header>
    <UiAlert v-if="error" variant="error">{{ error }}</UiAlert>
    <div v-if="pending" class="h-80 animate-pulse rounded-2xl bg-sand-100 dark:bg-pine-900" />
    <UiCard v-else-if="transaction">
      <FinanceTransactionForm
        :initial="transaction"
        submit-label="Dəyişiklikləri yadda saxla"
        :loading="loading"
        @submit="submit"
      />
    </UiCard>
    <UiAlert v-else variant="error">Əməliyyat tapılmadı.</UiAlert>
  </div>
</template>
