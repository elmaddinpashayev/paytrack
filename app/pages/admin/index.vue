<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'

definePageMeta({ layout: 'admin', middleware: ['auth', 'admin'] })

const { t } = useT()
useHead({ title: t('admin.title') })

interface AdminStats {
  totalUsers: number
  activeUsers: number
  suspendedUsers: number
  newThisMonth: number
}

const { data, pending, error } =
  await useFetch<ApiSuccess<AdminStats>>('/api/admin/stats')

const stats = computed(() => data.value?.data)

const cards = computed(() => [
  { label: t('admin.totalUsers'), value: stats.value?.totalUsers ?? 0 },
  { label: t('admin.activeUsers'), value: stats.value?.activeUsers ?? 0 },
  { label: t('admin.suspendedUsers'), value: stats.value?.suspendedUsers ?? 0 },
  { label: t('admin.newThisMonth'), value: stats.value?.newThisMonth ?? 0 },
])
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-bold">{{ t('admin.overview') }}</h1>

    <UiAlert v-if="error" variant="error">{{ t('common.error') }}</UiAlert>
    <p v-else-if="pending" class="text-sm text-sand-500">
      {{ t('common.loading') }}
    </p>

    <div v-else class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <UiCard v-for="card in cards" :key="card.label">
        <p class="text-sm text-sand-500 dark:text-sand-300">{{ card.label }}</p>
        <p class="mt-1 text-2xl font-bold tabular-nums">{{ card.value }}</p>
      </UiCard>
    </div>

    <UiCard>
      <p class="text-sm text-sand-500 dark:text-sand-300">
        {{ t('dashboard.comingSoon') }}
      </p>
    </UiCard>
  </div>
</template>
