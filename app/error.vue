<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useT()

const title = computed(() =>
  props.error.statusCode === 404
    ? t('errors.notFound')
    : props.error.statusCode === 403
      ? t('errors.forbidden')
      : t('errors.serverError'),
)

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main
    class="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center"
  >
    <p class="text-6xl font-bold text-pine-300 dark:text-pine-700">
      {{ error.statusCode }}
    </p>
    <h1 class="text-xl font-semibold">{{ title }}</h1>
    <p
      v-if="error.statusCode === 404"
      class="max-w-sm text-sm text-pine-800/70 dark:text-sand-200/70"
    >
      {{ t('errors.notFoundText') }}
    </p>
    <UiButton @click="goHome">{{ t('errors.goHome') }}</UiButton>
  </main>
</template>
