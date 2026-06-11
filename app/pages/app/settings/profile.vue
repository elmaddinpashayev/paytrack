<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'
import type { AuthUser } from '#shared/utils/permissions'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { t } = useT()
const { user } = useAuth()
useHead({ title: t('settings.profile') })

const form = reactive({
  name: user.value?.name ?? '',
  currency: user.value?.preference.currency ?? 'AZN',
  locale: user.value?.preference.locale ?? 'az',
  timezone: user.value?.preference.timezone ?? 'Asia/Baku',
  weekStartsOn: user.value?.preference.weekStartsOn ?? 1,
})

const loading = ref(false)
const saved = ref(false)
const formError = ref('')

async function submit() {
  loading.value = true
  saved.value = false
  formError.value = ''
  try {
    const res = await $fetch<ApiSuccess<AuthUser>>('/api/profile', {
      method: 'PUT',
      body: { ...form, weekStartsOn: Number(form.weekStartsOn) },
    })
    user.value = res.data
    saved.value = true
  } catch {
    formError.value = t('common.error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-bold">{{ t('settings.profile') }}</h1>

    <nav class="flex gap-2 overflow-x-auto text-sm">
      <NuxtLink
        to="/app/settings/profile"
        class="rounded-lg bg-pine-100 px-3 py-2 font-medium whitespace-nowrap dark:bg-pine-800"
        >{{ t('settings.profile') }}</NuxtLink
      >
      <NuxtLink
        to="/app/settings/security"
        class="rounded-lg px-3 py-2 font-medium whitespace-nowrap hover:bg-pine-50 dark:hover:bg-pine-900"
        >{{ t('settings.security') }}</NuxtLink
      >
      <NuxtLink
        to="/app/settings/appearance"
        class="rounded-lg px-3 py-2 font-medium whitespace-nowrap hover:bg-pine-50 dark:hover:bg-pine-900"
        >{{ t('settings.appearance') }}</NuxtLink
      >
    </nav>

    <UiCard>
      <form class="flex max-w-md flex-col gap-4" novalidate @submit.prevent="submit">
        <UiAlert v-if="saved" variant="success">{{ t('settings.profileSaved') }}</UiAlert>
        <UiAlert v-if="formError" variant="error">{{ formError }}</UiAlert>

        <UiInput
          id="name"
          v-model="form.name"
          :label="t('auth.name')"
          autocomplete="name"
          required
        />

        <div class="flex flex-col gap-1.5">
          <label for="currency" class="text-sm font-medium">{{
            t('settings.currency')
          }}</label>
          <select
            id="currency"
            v-model="form.currency"
            class="min-h-12 rounded-xl border border-sand-200 bg-white px-4 text-base dark:border-pine-800 dark:bg-pine-900"
          >
            <option value="AZN">AZN ₼</option>
          </select>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="locale" class="text-sm font-medium">{{
            t('settings.language')
          }}</label>
          <select
            id="locale"
            v-model="form.locale"
            class="min-h-12 rounded-xl border border-sand-200 bg-white px-4 text-base dark:border-pine-800 dark:bg-pine-900"
          >
            <option value="az">Azərbaycan dili</option>
          </select>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="weekStart" class="text-sm font-medium">{{
            t('settings.weekStart')
          }}</label>
          <select
            id="weekStart"
            v-model.number="form.weekStartsOn"
            class="min-h-12 rounded-xl border border-sand-200 bg-white px-4 text-base dark:border-pine-800 dark:bg-pine-900"
          >
            <option :value="1">{{ t('settings.monday') }}</option>
            <option :value="0">{{ t('settings.sunday') }}</option>
          </select>
        </div>

        <UiInput
          id="timezone"
          v-model="form.timezone"
          :label="t('settings.timezone')"
          autocomplete="off"
          required
        />

        <UiButton type="submit" :loading="loading">
          {{ t('common.save') }}
        </UiButton>
      </form>
    </UiCard>
  </div>
</template>
