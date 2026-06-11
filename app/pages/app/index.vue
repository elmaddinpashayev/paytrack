<script setup lang="ts">
definePageMeta({ layout: 'app', middleware: 'auth' })

const { t } = useT()
const { user, logout } = useAuth()
useHead({ title: t('dashboard.title') })

const roleKey = computed(() => `roles.${user.value?.role ?? 'USER'}` as const)
const statusKey = computed(
  () => `statuses.${user.value?.status ?? 'ACTIVE'}` as const,
)
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-bold">
      {{ t('dashboard.greeting') }}, {{ user?.name }} 👋
    </h1>

    <UiCard>
      <h2 class="mb-3 font-semibold">{{ t('dashboard.accountInfo') }}</h2>
      <dl class="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt class="text-pine-900/60 dark:text-sand-50/60">
            {{ t('auth.email') }}
          </dt>
          <dd class="font-medium">{{ user?.email }}</dd>
        </div>
        <div>
          <dt class="text-pine-900/60 dark:text-sand-50/60">
            {{ t('dashboard.role') }}
          </dt>
          <dd class="font-medium">{{ t(roleKey) }}</dd>
        </div>
        <div>
          <dt class="text-pine-900/60 dark:text-sand-50/60">
            {{ t('dashboard.status') }}
          </dt>
          <dd class="font-medium">{{ t(statusKey) }}</dd>
        </div>
        <div>
          <dt class="text-pine-900/60 dark:text-sand-50/60">
            {{ t('dashboard.memberSince') }}
          </dt>
          <dd class="font-medium">
            {{ user ? formatDate(user.createdAt, user.preference.timezone) : '—' }}
          </dd>
        </div>
      </dl>
    </UiCard>

    <UiAlert variant="info">{{ t('dashboard.comingSoon') }}</UiAlert>

    <div class="flex flex-col gap-3 sm:flex-row">
      <UiButton variant="secondary" @click="navigateTo('/app/settings/profile')">
        {{ t('dashboard.goToSettings') }}
      </UiButton>
      <UiButton variant="ghost" @click="logout">
        {{ t('nav.logout') }}
      </UiButton>
    </div>
  </div>
</template>
