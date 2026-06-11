<script setup lang="ts">
import { FormApiError } from '~/composables/useAuth'
import { translate, DEFAULT_LOCALE, type TranslationKey } from '#shared/i18n'

definePageMeta({ layout: 'auth', middleware: 'guest' })

const { t } = useT()
const route = useRoute()
useHead({ title: t('auth.resetPasswordTitle') })

const token = computed(() =>
  typeof route.query.token === 'string' ? route.query.token : '',
)
const password = ref('')
const passwordConfirm = ref('')
const loading = ref(false)
const done = ref(false)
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
    await $fetch('/api/auth/reset-password', {
      method: 'POST',
      body: {
        token: token.value,
        password: password.value,
        passwordConfirm: passwordConfirm.value,
      },
    })
    done.value = true
  } catch (err) {
    const data = (err as { data?: { data?: { success: false; error: { code: string; message: string; fields?: Record<string, string> } } } })?.data?.data
    if (data && data.success === false) {
      const apiErr = new FormApiError(data.error)
      formError.value = tMsg(apiErr.message)
      fieldErrors.value = Object.fromEntries(
        Object.entries(apiErr.fields).map(([k, v]) => [k, tMsg(v)]),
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
    <h1 class="mb-4 text-lg font-semibold">{{ t('auth.resetPasswordTitle') }}</h1>
    <UiAlert v-if="!token" variant="error">{{ t('auth.tokenInvalid') }}</UiAlert>
    <template v-else-if="done">
      <UiAlert variant="success">{{ t('auth.resetPasswordSuccess') }}</UiAlert>
      <NuxtLink
        to="/login"
        class="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-pine-700 px-5 text-sm font-semibold text-white hover:bg-pine-600"
      >
        {{ t('auth.login') }}
      </NuxtLink>
    </template>
    <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <UiAlert v-if="formError" variant="error">{{ formError }}</UiAlert>
      <UiInput
        id="password"
        v-model="password"
        :label="t('auth.newPassword')"
        type="password"
        autocomplete="new-password"
        :error="fieldErrors.password"
        required
      />
      <UiInput
        id="passwordConfirm"
        v-model="passwordConfirm"
        :label="t('auth.passwordConfirm')"
        type="password"
        autocomplete="new-password"
        :error="fieldErrors.passwordConfirm"
        required
      />
      <UiButton type="submit" :loading="loading" block>
        {{ t('common.save') }}
      </UiButton>
    </form>
  </UiCard>
</template>
