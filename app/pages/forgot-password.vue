<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })

const { t } = useT()
useHead({ title: t('auth.forgotPasswordTitle') })

const email = ref('')
const loading = ref(false)
const sent = ref(false)
const formError = ref('')

async function submit() {
  loading.value = true
  formError.value = ''
  try {
    await $fetch('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: email.value },
    })
    sent.value = true
  } catch {
    formError.value = t('auth.rateLimited')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <h1 class="mb-2 text-lg font-semibold">{{ t('auth.forgotPasswordTitle') }}</h1>
    <p class="mb-4 text-sm text-pine-900/70 dark:text-sand-50/70">
      {{ t('auth.forgotPasswordText') }}
    </p>
    <UiAlert v-if="sent" variant="success">
      {{ t('auth.forgotPasswordSent') }}
    </UiAlert>
    <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <UiAlert v-if="formError" variant="error">{{ formError }}</UiAlert>
      <UiInput
        id="email"
        v-model="email"
        :label="t('auth.email')"
        type="email"
        inputmode="email"
        autocomplete="email"
        :placeholder="t('auth.emailPlaceholder')"
        required
      />
      <UiButton type="submit" :loading="loading" block>
        {{ t('auth.sendResetLink') }}
      </UiButton>
    </form>
    <p class="mt-4 text-center text-sm">
      <NuxtLink to="/login" class="text-pine-700 hover:underline dark:text-pine-300">
        {{ t('common.back') }}
      </NuxtLink>
    </p>
  </UiCard>
</template>
