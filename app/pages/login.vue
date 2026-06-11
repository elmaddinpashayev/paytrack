<script setup lang="ts">
import { FormApiError } from '~/composables/useAuth'
import { translate, DEFAULT_LOCALE, type TranslationKey } from '#shared/i18n'

definePageMeta({ layout: 'auth', middleware: 'guest' })

const { t } = useT()
const { login } = useAuth()
const route = useRoute()

useHead({ title: t('auth.loginTitle') })

const email = ref('')
const password = ref('')
const loading = ref(false)
const formError = ref('')
const fieldErrors = ref<Record<string, string>>({})

function tMsg(key: string): string {
  return translate(DEFAULT_LOCALE, key as TranslationKey)
}

async function submit() {
  loading.value = true
  formError.value = ''
  fieldErrors.value = {}
  try {
    await login(email.value, password.value)
    const redirect = route.query.redirect
    const target =
      typeof redirect === 'string' &&
      redirect.startsWith('/') &&
      !redirect.startsWith('//')
        ? redirect
        : '/app'
    await navigateTo(target)
  } catch (err) {
    if (err instanceof FormApiError) {
      formError.value = tMsg(err.message)
      fieldErrors.value = Object.fromEntries(
        Object.entries(err.fields).map(([k, v]) => [k, tMsg(v)]),
      )
    } else {
      formError.value = t('common.error')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <h1 class="mb-4 text-lg font-semibold">{{ t('auth.loginTitle') }}</h1>
    <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <UiAlert v-if="formError" variant="error">{{ formError }}</UiAlert>
      <UiInput
        id="email"
        v-model="email"
        :label="t('auth.email')"
        type="email"
        inputmode="email"
        autocomplete="email"
        :placeholder="t('auth.emailPlaceholder')"
        :error="fieldErrors.email"
        required
      />
      <UiInput
        id="password"
        v-model="password"
        :label="t('auth.password')"
        type="password"
        autocomplete="current-password"
        :error="fieldErrors.password"
        required
      />
      <div class="text-right text-sm">
        <NuxtLink to="/forgot-password" class="text-pine-700 hover:underline dark:text-pine-300">
          {{ t('auth.forgotPassword') }}
        </NuxtLink>
      </div>
      <UiButton type="submit" :loading="loading" block>
        {{ t('auth.login') }}
      </UiButton>
    </form>
    <p class="mt-4 text-center text-sm text-pine-900/70 dark:text-sand-50/70">
      {{ t('auth.noAccount') }}
      <NuxtLink to="/register" class="font-medium text-pine-700 hover:underline dark:text-pine-300">
        {{ t('auth.register') }}
      </NuxtLink>
    </p>
  </UiCard>
</template>
