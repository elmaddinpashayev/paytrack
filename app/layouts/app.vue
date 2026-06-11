<script setup lang="ts">
import { isAdmin } from '#shared/utils/permissions'

const { t } = useT()
const { user, logout } = useAuth()

const navItems = computed(() => [
  { to: '/app', label: 'Ana səhifə' },
  { to: '/app/transactions', label: 'Əməliyyatlar' },
  { to: '/app/transactions/new', label: 'Yeni əməliyyat' },
  { to: '/app/categories', label: 'Kateqoriyalar' },
  { to: '/app/budgets', label: 'Büdcələr' },
  { to: '/app/reports', label: 'Hesabatlar' },
  { to: '/app/settings/profile', label: 'Parametrlər' },
])

const isCurrentUserAdmin = computed(() => isAdmin(user.value))

const mobileItems = [
  { to: '/app', label: 'Ana', icon: '⌂' },
  { to: '/app/transactions', label: 'Əməliyyat', icon: '≡' },
  { to: '/app/reports', label: 'Hesabat', icon: '▦' },
  { to: '/app/settings/profile', label: 'Profil', icon: '○' },
]
</script>

<template>
  <div class="flex min-h-dvh flex-col overflow-x-hidden bg-sand-50 lg:flex-row dark:bg-slate-950">
    <aside
      class="hidden w-64 shrink-0 flex-col border-r border-sky-100 bg-white p-4 lg:flex dark:border-sky-900/50 dark:bg-slate-900"
    >
      <NuxtLink to="/app" class="mb-6 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
        <span class="flex size-9 items-center justify-center rounded-xl bg-sky-500 text-white">₼</span>
        {{ t('app.name') }}
      </NuxtLink>

      <nav class="flex flex-1 flex-col gap-1 text-sm">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="rounded-xl px-3 py-2.5 font-medium text-slate-600 hover:bg-sky-50 hover:text-sky-800 dark:text-slate-300 dark:hover:bg-sky-950/35 dark:hover:text-sky-200"
          active-class="bg-sky-100 text-sky-900 dark:bg-sky-950/55 dark:text-sky-100"
        >
          {{ item.label }}
        </NuxtLink>
        <NuxtLink
          v-if="isCurrentUserAdmin"
          to="/admin"
          class="rounded-xl px-3 py-2.5 font-medium text-slate-600 hover:bg-sky-50 hover:text-sky-800 dark:text-slate-300 dark:hover:bg-sky-950/35"
        >
          Admin paneli
        </NuxtLink>
      </nav>

      <button
        type="button"
        class="mt-4 min-h-11 rounded-xl px-3 text-left text-sm font-semibold text-nar-600 hover:bg-red-50 dark:hover:bg-red-950/25"
        @click="logout"
      >
        Çıxış
      </button>
    </aside>

    <div class="flex min-h-dvh min-w-0 flex-1 flex-col">
      <header
        class="safe-top sticky top-0 z-20 flex h-12 items-center justify-between border-b border-sky-100 bg-white/90 px-4 backdrop-blur lg:hidden dark:border-sky-900/50 dark:bg-slate-900/90"
      >
        <NuxtLink to="/app" class="font-bold text-slate-900 dark:text-white">{{ t('app.name') }}</NuxtLink>
        <NuxtLink
          to="/app/settings/profile"
          class="flex size-8 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-800 dark:bg-sky-900/70 dark:text-sky-100"
          aria-label="Profil"
        >
          {{ user?.name?.slice(0, 1) }}
        </NuxtLink>
      </header>

      <main class="mx-auto w-full max-w-7xl flex-1 px-3 py-4 pb-24 sm:px-5 lg:px-8 lg:py-8 lg:pb-8">
        <slot />
      </main>

      <nav
        class="safe-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-sky-100 bg-white/95 text-[10px] font-semibold backdrop-blur lg:hidden dark:border-sky-900/50 dark:bg-slate-900/95"
        aria-label="Mobil naviqasiya"
      >
        <NuxtLink
          :to="mobileItems[0].to"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-slate-500"
          active-class="text-sky-700 dark:text-sky-300"
        >
          <span class="text-base">{{ mobileItems[0].icon }}</span>
          {{ mobileItems[0].label }}
        </NuxtLink>
        <NuxtLink
          :to="mobileItems[1].to"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-slate-500"
          active-class="text-sky-700 dark:text-sky-300"
        >
          <span class="text-base">{{ mobileItems[1].icon }}</span>
          {{ mobileItems[1].label }}
        </NuxtLink>
        <NuxtLink
          to="/app/transactions/new"
          class="-mt-4 flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-sky-700 dark:text-sky-200"
          aria-label="Yeni əməliyyat"
        >
          <span class="flex size-12 items-center justify-center rounded-full bg-sky-500 text-2xl leading-none text-white shadow-lg shadow-sky-900/15">+</span>
          Əlavə et
        </NuxtLink>
        <NuxtLink
          :to="mobileItems[2].to"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-slate-500"
          active-class="text-sky-700 dark:text-sky-300"
        >
          <span class="text-base">{{ mobileItems[2].icon }}</span>
          {{ mobileItems[2].label }}
        </NuxtLink>
        <NuxtLink
          :to="mobileItems[3].to"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-slate-500"
          active-class="text-sky-700 dark:text-sky-300"
        >
          <span class="text-base">{{ mobileItems[3].icon }}</span>
          {{ mobileItems[3].label }}
        </NuxtLink>
      </nav>
    </div>
  </div>
</template>
