<script setup lang="ts">
const { t } = useT()
</script>

<template>
  <main
    class="flex min-h-dvh flex-col items-center justify-center px-4 py-10"
  >
    <NuxtLink to="/" class="mb-8 flex items-center gap-2 text-lg font-bold">
      <span
        class="flex size-9 items-center justify-center rounded-lg bg-pine-700 text-white"
        aria-hidden="true"
        >₼</span
      >
      {{ t('app.name') }}
    </NuxtLink>
    <div class="w-full max-w-sm">
      <slot />
    </div>
  </main>
</template>
