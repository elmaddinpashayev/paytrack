<script setup lang="ts">
import { isAdmin } from '#shared/utils/permissions'

const { t } = useT()
const { user, logout } = useAuth()

const navItems = computed(() => [
  { to: '/app', label: 'Ana səhifə', short: 'Ana' },
  { to: '/app/transactions', label: 'Əməliyyatlar', short: 'Əməliyyat' },
  { to: '/app/transactions/new', label: 'Yeni əməliyyat', short: 'Əlavə et' },
  { to: '/app/categories', label: 'Kateqoriyalar', short: 'Kateqoriya' },
  { to: '/app/budgets', label: 'Büdcələr', short: 'Büdcə' },
  { to: '/app/reports', label: 'Hesabatlar', short: 'Hesabat' },
  { to: '/app/settings/profile', label: 'Parametrlər', short: 'Profil' },
])

const isCurrentUserAdmin = computed(() => isAdmin(user.value))

const mobileItems = [
  { to: '/app', label: 'Ana' },
  { to: '/app/transactions', label: 'Əməliyyatlar' },
  { to: '/app/reports', label: 'Hesabatlar' },
  { to: '/app/settings/profile', label: 'Profil' },
]
</script>

<template>
  <div class="flex min-h-dvh flex-col overflow-x-hidden lg:flex-row">
    <aside
      class="hidden w-64 shrink-0 flex-col border-r border-sand-200 bg-white p-4 lg:flex dark:border-pine-800 dark:bg-pine-900"
    >
      <NuxtLink to="/app" class="mb-6 flex items-center gap-2 font-bold">
        <span class="flex size-9 items-center justify-center rounded-lg bg-pine-700 text-white">₼</span>
        {{ t('app.name') }}
      </NuxtLink>

      <nav class="flex flex-1 flex-col gap-1 text-sm">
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
          v-if="isCurrentUserAdmin"
          to="/admin"
          class="rounded-lg px-3 py-2.5 font-medium hover:bg-pine-50 dark:hover:bg-pine-800"
        >
          Admin paneli
        </NuxtLink>
      </nav>

      <button
        type="button"
        class="mt-4 min-h-11 rounded-lg px-3 text-left text-sm font-semibold text-nar-600 hover:bg-nar-500/10"
        @click="logout"
      >
        Çıxış
      </button>
    </aside>

    <div class="flex min-h-dvh min-w-0 flex-1 flex-col">
      <header
        class="safe-top sticky top-0 z-20 flex h-12 items-center justify-between border-b border-sand-200 bg-white/90 px-4 backdrop-blur lg:hidden dark:border-pine-700/70 dark:bg-pine-800/90"
      >
        <NuxtLink to="/app" class="font-bold">{{ t('app.name') }}</NuxtLink>
        <NuxtLink
          to="/app/settings/profile"
          class="flex size-8 items-center justify-center rounded-full bg-pine-100 text-xs font-bold text-pine-800 dark:bg-pine-700/70 dark:text-sand-50"
          aria-label="Profil"
        >
          {{ user?.name?.slice(0, 1) }}
        </NuxtLink>
      </header>

      <main class="mx-auto w-full max-w-7xl flex-1 px-3 py-4 pb-24 sm:px-5 lg:px-8 lg:py-8 lg:pb-8">
        <slot />
      </main>

      <nav
        class="safe-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-sand-200 bg-white/95 text-[10px] font-semibold backdrop-blur lg:hidden dark:border-pine-700/70 dark:bg-pine-800/95"
        aria-label="Mobil naviqasiya"
      >
        <NuxtLink
          :to="mobileItems[0].to"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1"
          active-class="text-pine-700 dark:text-pine-300"
        >
          <span class="text-base">⌂</span>
          {{ mobileItems[0].label }}
        </NuxtLink>
        <NuxtLink
          :to="mobileItems[1].to"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1"
          active-class="text-pine-700 dark:text-pine-300"
        >
          <span class="text-base">≡</span>
          {{ mobileItems[1].label }}
        </NuxtLink>
        <NuxtLink
          to="/app/transactions/new"
          class="-mt-4 flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-pine-700 dark:text-pine-200"
          aria-label="Yeni əməliyyat"
        >
          <span class="flex size-12 items-center justify-center rounded-full bg-pine-600 text-2xl leading-none text-white shadow-lg shadow-pine-900/15">+</span>
          Əlavə et
        </NuxtLink>
        <NuxtLink
          :to="mobileItems[2].to"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1"
          active-class="text-pine-700 dark:text-pine-300"
        >
          <span class="text-base">▦</span>
          {{ mobileItems[2].label }}
        </NuxtLink>
        <NuxtLink
          :to="mobileItems[3].to"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1"
          active-class="text-pine-700 dark:text-pine-300"
        >
          <span class="text-base">○</span>
          {{ mobileItems[3].label }}
        </NuxtLink>
      </nav>
    </div>
  </div>
</template>
