<script setup lang="ts">
const { t } = useT()
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header
      class="safe-top border-b border-pine-800 bg-pine-900 text-sand-50"
    >
      <div
        class="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4"
      >
        <span class="font-bold">{{ t('app.name') }} · {{ t('admin.title') }}</span>
        <NuxtLink
          to="/app"
          class="rounded-lg px-3 py-2 text-sm font-medium hover:bg-pine-800"
        >
          {{ t('admin.backToApp') }}
        </NuxtLink>
      </div>
    </header>
    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
      <slot />
    </main>
  </div>
</template>
