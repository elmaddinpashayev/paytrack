<script setup lang="ts">
import { FormApiError } from '~/composables/useAuth'
import { registerSchema } from '#shared/validation/auth'
import { translate, DEFAULT_LOCALE, type TranslationKey } from '#shared/i18n'

definePageMeta({ layout: 'auth', middleware: 'guest' })

const { t } = useT()
const { register } = useAuth()

useHead({ title: t('auth.registerTitle') })

const form = reactive({
  name: '',
  email: '',
  password: '',
  passwordConfirm: '',
})
const loading = ref(false)
const formError = ref('')
const fieldErrors = ref<Record<string, string>>({})

function tMsg(key: string): string {
  return translate(DEFAULT_LOCALE, key as TranslationKey)
}

async function submit() {
  formError.value = ''
  fieldErrors.value = {}

  // Client tərəfi validasiya — eyni Zod sxemi server tərəfində də işləyir
  const parsed = registerSchema.safeParse(form)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const path = issue.path.join('.')
      if (path && !fieldErrors.value[path]) {
        fieldErrors.value[path] = tMsg(issue.message)
      }
    }
    return
  }

  loading.value = true
  try {
    await register(parsed.data)
    await navigateTo('/app')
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
    <h1 class="mb-4 text-lg font-semibold">{{ t('auth.registerTitle') }}</h1>
    <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <UiAlert v-if="formError" variant="error">{{ formError }}</UiAlert>
      <UiInput
        id="name"
        v-model="form.name"
        :label="t('auth.name')"
        autocomplete="name"
        :placeholder="t('auth.namePlaceholder')"
        :error="fieldErrors.name"
        required
      />
      <UiInput
        id="email"
        v-model="form.email"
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
        v-model="form.password"
        :label="t('auth.password')"
        type="password"
        autocomplete="new-password"
        :error="fieldErrors.password"
        required
      />
      <UiInput
        id="passwordConfirm"
        v-model="form.passwordConfirm"
        :label="t('auth.passwordConfirm')"
        type="password"
        autocomplete="new-password"
        :error="fieldErrors.passwordConfirm"
        required
      />
      <UiButton type="submit" :loading="loading" block>
        {{ t('auth.register') }}
      </UiButton>
    </form>
    <p class="mt-4 text-center text-sm text-pine-900/70 dark:text-sand-50/70">
      {{ t('auth.haveAccount') }}
      <NuxtLink to="/login" class="font-medium text-pine-700 hover:underline dark:text-pine-300">
        {{ t('auth.login') }}
      </NuxtLink>
    </p>
  </UiCard>
</template>
