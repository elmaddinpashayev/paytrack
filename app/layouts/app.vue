<script setup lang="ts">
import { isAdmin } from '#shared/utils/permissions'

const { t } = useT()
const { user } = useAuth()

const navItems = computed(() => [
  { to: '/app', label: t('nav.home'), icon: 'home' },
  { to: '/app/settings/profile', label: t('nav.settings'), icon: 'settings' },
])
</script>

<template>
  <div class="flex min-h-dvh flex-col lg:flex-row">
    <!-- Desktop: sol sidebar -->
    <aside
      class="hidden w-60 shrink-0 flex-col border-r border-sand-200 bg-white p-4 lg:flex dark:border-pine-800 dark:bg-pine-900"
    >
      <NuxtLink to="/app" class="mb-6 flex items-center gap-2 font-bold">
        <span
          class="flex size-8 items-center justify-center rounded-lg bg-pine-700 text-white"
          aria-hidden="true"
          >₼</span
        >
        {{ t('app.name') }}
      </NuxtLink>
      <nav class="flex flex-col gap-1 text-sm">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="rounded-lg px-3 py-2.5 font-medium hover:bg-pine-50 dark:hover:bg-pine-800"
          active-class="bg-pine-100 text-pine-900 dark:bg-pine-800 dark:text-sand-50"
        >
          {{ item.label }}
        </NuxtLink>
        <NuxtLink
          v-if="isAdmin(user)"
          to="/admin"
          class="rounded-lg px-3 py-2.5 font-medium hover:bg-pine-50 dark:hover:bg-pine-800"
        >
          {{ t('nav.admin') }}
        </NuxtLink>
      </nav>
    </aside>

    <div class="flex min-h-dvh flex-1 flex-col">
      <!-- Mobil başlıq -->
      <header
        class="safe-top flex h-14 items-center justify-between border-b border-sand-200 bg-white px-4 lg:hidden dark:border-pine-800 dark:bg-pine-900"
      >
        <span class="font-bold">{{ t('app.name') }}</span>
        <NuxtLink
          to="/app/settings/profile"
          class="flex size-9 items-center justify-center rounded-full bg-pine-100 text-sm font-bold text-pine-800 dark:bg-pine-800 dark:text-sand-50"
          :aria-label="t('nav.profile')"
        >
          {{ user?.name?.charAt(0).toUpperCase() }}
        </NuxtLink>
      </header>

      <main class="mx-auto w-full max-w-4xl flex-1 px-4 py-6 pb-24 lg:pb-6">
        <slot />
      </main>

      <!-- Mobil alt naviqasiya -->
      <nav
        class="safe-bottom fixed inset-x-0 bottom-0 flex justify-around border-t border-sand-200 bg-white text-xs font-medium lg:hidden dark:border-pine-800 dark:bg-pine-900"
        :aria-label="t('nav.home')"
      >
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 px-2 py-2"
          active-class="text-pine-700 dark:text-pine-300"
        >
          <span aria-hidden="true" class="text-lg leading-none">
            {{ item.icon === 'home' ? '⌂' : '⚙' }}
          </span>
          {{ item.label }}
        </NuxtLink>
      </nav>
    </div>
  </div>
</template>
