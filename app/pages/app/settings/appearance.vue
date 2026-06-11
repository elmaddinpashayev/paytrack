<script setup lang="ts">
import type { ThemeOption } from '#shared/utils/permissions'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { t } = useT()
const { theme, setTheme } = useTheme()
useHead({ title: t('settings.appearance') })

const options: { value: ThemeOption; labelKey: 'settings.themeLight' | 'settings.themeDark' | 'settings.themeSystem' }[] =
  [
    { value: 'LIGHT', labelKey: 'settings.themeLight' },
    { value: 'DARK', labelKey: 'settings.themeDark' },
    { value: 'SYSTEM', labelKey: 'settings.themeSystem' },
  ]

async function choose(value: ThemeOption) {
  await setTheme(value, true)
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-bold">{{ t('settings.appearance') }}</h1>

    <nav class="flex gap-2 overflow-x-auto text-sm">
      <NuxtLink
        to="/app/settings/profile"
        class="rounded-lg px-3 py-2 font-medium whitespace-nowrap hover:bg-pine-50 dark:hover:bg-pine-900"
        >{{ t('settings.profile') }}</NuxtLink
      >
      <NuxtLink
        to="/app/settings/security"
        class="rounded-lg px-3 py-2 font-medium whitespace-nowrap hover:bg-pine-50 dark:hover:bg-pine-900"
        >{{ t('settings.security') }}</NuxtLink
      >
      <NuxtLink
        to="/app/settings/appearance"
        class="rounded-lg bg-pine-100 px-3 py-2 font-medium whitespace-nowrap dark:bg-pine-800"
        >{{ t('settings.appearance') }}</NuxtLink
      >
    </nav>

    <UiCard>
      <fieldset>
        <legend class="mb-3 text-base font-semibold">
          {{ t('settings.theme') }}
        </legend>
        <div class="flex flex-col gap-2 sm:flex-row">
          <label
            v-for="opt in options"
            :key="opt.value"
            class="flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors"
            :class="
              theme === opt.value
                ? 'border-pine-600 bg-pine-50 dark:border-pine-400 dark:bg-pine-900'
                : 'border-sand-200 hover:border-pine-300 dark:border-pine-800'
            "
          >
            <input
              type="radio"
              name="theme"
              :value="opt.value"
              :checked="theme === opt.value"
              class="size-4 accent-pine-700"
              @change="choose(opt.value)"
            >
            <span class="text-sm font-medium">{{ t(opt.labelKey) }}</span>
          </label>
        </div>
      </fieldset>
    </UiCard>
  </div>
</template>
