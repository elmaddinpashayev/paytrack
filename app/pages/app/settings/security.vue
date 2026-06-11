<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'
import { changePasswordSchema } from '#shared/validation/auth'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { t } = useT()
useHead({ title: t('settings.security') })

interface SessionItem {
  id: string
  userAgent: string | null
  lastUsedAt: string
  createdAt: string
  current: boolean
}

const form = reactive({
  currentPassword: '',
  password: '',
  passwordConfirm: '',
})

const loading = ref(false)
const changed = ref(false)
const formError = ref('')
const fieldErrors = ref<Record<string, string>>({})

const {
  data: sessionsRes,
  refresh: refreshSessions,
  pending: sessionsLoading,
} = await useFetch<ApiSuccess<SessionItem[]>>('/api/auth/sessions')

const sessions = computed(() => sessionsRes.value?.data ?? [])

const othersLoading = ref(false)
const othersClosed = ref(false)

function translateKey(key: string): string {
  // Validasiya mesajları lüğət açarı kimi gəlir; tapılmasa olduğu kimi göstər.
  const translated = t(key as Parameters<typeof t>[0])
  return translated || key
}

async function submit() {
  formError.value = ''
  fieldErrors.value = {}
  changed.value = false

  const parsed = changePasswordSchema.safeParse(form)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const path = issue.path[0]
      if (typeof path === 'string' && !fieldErrors.value[path]) {
        fieldErrors.value[path] = translateKey(issue.message)
      }
    }
    return
  }

  loading.value = true
  try {
    await $fetch('/api/auth/change-password', {
      method: 'POST',
      body: parsed.data,
    })
    changed.value = true
    form.currentPassword = ''
    form.password = ''
    form.passwordConfirm = ''
    await refreshSessions()
  } catch (err) {
    const data = (err as { data?: { data?: { error?: { code?: string; fields?: Record<string, string> } } } })
      ?.data?.data
    if (data?.error?.code === 'INVALID_CREDENTIALS') {
      fieldErrors.value.currentPassword = t('auth.invalidCredentials')
    } else if (data?.error?.fields) {
      for (const [key, msg] of Object.entries(data.error.fields)) {
        fieldErrors.value[key] = translateKey(msg)
      }
    } else {
      formError.value = t('common.error')
    }
  } finally {
    loading.value = false
  }
}

async function logoutOthers() {
  othersLoading.value = true
  othersClosed.value = false
  try {
    await $fetch('/api/auth/sessions/others', { method: 'DELETE' })
    othersClosed.value = true
    await refreshSessions()
  } catch {
    formError.value = t('common.error')
  } finally {
    othersLoading.value = false
  }
}

function shortAgent(ua: string | null): string {
  if (!ua) return '—'
  if (/iphone|ipad/i.test(ua)) return 'iPhone / iPad'
  if (/android/i.test(ua)) return 'Android'
  if (/macintosh/i.test(ua)) return 'Mac'
  if (/windows/i.test(ua)) return 'Windows'
  if (/linux/i.test(ua)) return 'Linux'
  return ua.slice(0, 40)
}

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString('az-Latn-AZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-bold">{{ t('settings.security') }}</h1>

    <nav class="flex gap-2 overflow-x-auto text-sm">
      <NuxtLink
        to="/app/settings/profile"
        class="rounded-lg px-3 py-2 font-medium whitespace-nowrap hover:bg-pine-50 dark:hover:bg-pine-900"
        >{{ t('settings.profile') }}</NuxtLink
      >
      <NuxtLink
        to="/app/settings/security"
        class="rounded-lg bg-pine-100 px-3 py-2 font-medium whitespace-nowrap dark:bg-pine-800"
        >{{ t('settings.security') }}</NuxtLink
      >
      <NuxtLink
        to="/app/settings/appearance"
        class="rounded-lg px-3 py-2 font-medium whitespace-nowrap hover:bg-pine-50 dark:hover:bg-pine-900"
        >{{ t('settings.appearance') }}</NuxtLink
      >
    </nav>

    <UiCard>
      <h2 class="mb-4 text-base font-semibold">{{ t('auth.changePassword') }}</h2>
      <form class="flex max-w-md flex-col gap-4" novalidate @submit.prevent="submit">
        <UiAlert v-if="changed" variant="success">{{
          t('auth.passwordChanged')
        }}</UiAlert>
        <UiAlert v-if="formError" variant="error">{{ formError }}</UiAlert>

        <UiInput
          id="currentPassword"
          v-model="form.currentPassword"
          type="password"
          :label="t('auth.currentPassword')"
          autocomplete="current-password"
          :error="fieldErrors.currentPassword"
          required
        />
        <UiInput
          id="newPassword"
          v-model="form.password"
          type="password"
          :label="t('auth.newPassword')"
          autocomplete="new-password"
          :error="fieldErrors.password"
          required
        />
        <UiInput
          id="passwordConfirm"
          v-model="form.passwordConfirm"
          type="password"
          :label="t('auth.passwordConfirm')"
          autocomplete="new-password"
          :error="fieldErrors.passwordConfirm"
          required
        />

        <UiButton type="submit" :loading="loading">
          {{ t('auth.changePassword') }}
        </UiButton>
      </form>
    </UiCard>

    <UiCard>
      <div class="mb-4 flex items-center justify-between gap-2">
        <h2 class="text-base font-semibold">{{ t('settings.activeSessions') }}</h2>
        <UiButton
          v-if="sessions.length > 1"
          variant="secondary"
          :loading="othersLoading"
          @click="logoutOthers"
        >
          {{ t('settings.logoutOthers') }}
        </UiButton>
      </div>

      <UiAlert v-if="othersClosed" variant="success" class="mb-3">{{
        t('settings.otherSessionsClosed')
      }}</UiAlert>

      <p v-if="sessionsLoading" class="text-sm text-sand-500">
        {{ t('common.loading') }}
      </p>

      <ul v-else class="flex flex-col divide-y divide-sand-100 dark:divide-pine-800">
        <li
          v-for="s in sessions"
          :key="s.id"
          class="flex items-center justify-between gap-3 py-3"
        >
          <div class="min-w-0">
            <p class="truncate text-sm font-medium">
              {{ shortAgent(s.userAgent) }}
              <span
                v-if="s.current"
                class="ml-1 rounded-full bg-pine-100 px-2 py-0.5 text-xs font-semibold text-pine-700 dark:bg-pine-800 dark:text-pine-200"
                >{{ t('settings.currentSession') }}</span
              >
            </p>
            <p class="text-xs text-sand-500">
              {{ t('settings.lastActive') }}: {{ formatWhen(s.lastUsedAt) }}
            </p>
          </div>
        </li>
      </ul>
    </UiCard>
  </div>
</template>
