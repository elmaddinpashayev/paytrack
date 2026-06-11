<script setup lang="ts">
const { t } = useT()
const { user } = useAuth()
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header
      class="safe-top border-b border-sand-200 bg-white/80 backdrop-blur dark:border-pine-800 dark:bg-pine-950/80"
    >
      <div
        class="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4"
      >
        <NuxtLink to="/" class="flex items-center gap-2 font-bold">
          <span
            class="flex size-8 items-center justify-center rounded-lg bg-pine-700 text-white"
            aria-hidden="true"
            >₼</span
          >
          {{ t('app.name') }}
        </NuxtLink>
        <nav class="flex items-center gap-2 text-sm">
          <template v-if="user">
            <NuxtLink
              to="/app"
              class="rounded-lg px-3 py-2 font-medium hover:bg-pine-50 dark:hover:bg-pine-900"
            >
              {{ t('nav.home') }}
            </NuxtLink>
          </template>
          <template v-else>
            <NuxtLink
              to="/login"
              class="rounded-lg px-3 py-2 font-medium hover:bg-pine-50 dark:hover:bg-pine-900"
            >
              {{ t('auth.login') }}
            </NuxtLink>
            <NuxtLink
              to="/register"
              class="rounded-lg bg-pine-700 px-3 py-2 font-medium text-white hover:bg-pine-600"
            >
              {{ t('auth.register') }}
            </NuxtLink>
          </template>
        </nav>
      </div>
    </header>
    <main class="flex-1">
      <slot />
    </main>
    <footer
      class="safe-bottom border-t border-sand-200 py-6 text-center text-sm text-pine-900/60 dark:border-pine-800 dark:text-sand-50/60"
    >
      <div class="flex justify-center gap-4">
        <NuxtLink to="/privacy" class="hover:underline">{{
          t('legal.privacyTitle')
        }}</NuxtLink>
        <NuxtLink to="/terms" class="hover:underline">{{
          t('legal.termsTitle')
        }}</NuxtLink>
      </div>
    </footer>
  </div>
</template>
