<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'

definePageMeta({ layout: 'app', middleware: 'auth' })
useHead({ title: 'Yeni əməliyyat' })

const loading = ref(false)
const message = ref('')
const error = ref('')

async function submit(input: Record<string, unknown>) {
  loading.value = true
  error.value = ''
  try {
    await $fetch<ApiSuccess<unknown>>('/api/transactions', {
      method: 'POST',
      body: input,
    })
    message.value = 'Əməliyyat uğurla yaradıldı.'
    await navigateTo('/app/transactions')
  } catch {
    error.value = 'Əməliyyat yaradılmadı. Məlumatları yoxlayın.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mx-auto grid max-w-2xl gap-5">
    <header>
      <h1 class="text-2xl font-bold">Yeni əməliyyat</h1>
      <p class="text-sm text-pine-900/65 dark:text-sand-100/65">
        Əvvəlcə məbləğ, kateqoriya və tarixi daxil edin. Digər sahələr istəyə bağlıdır.
      </p>
    </header>
    <UiAlert v-if="message" variant="success">{{ message }}</UiAlert>
    <UiAlert v-if="error" variant="error">{{ error }}</UiAlert>
    <UiCard>
      <FinanceTransactionForm submit-label="Əməliyyat əlavə et" compact :loading="loading" @submit="submit" />
    </UiCard>
  </div>
</template>
