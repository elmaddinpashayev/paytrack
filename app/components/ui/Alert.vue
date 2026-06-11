<script setup lang="ts">
withDefaults(
  defineProps<{ variant?: 'success' | 'error' | 'info' }>(),
  { variant: 'info' },
)
</script>

<template>
  <div
    role="status"
    :class="[
      'rounded-xl border px-4 py-3 text-sm',
      variant === 'success'
        ? 'border-pine-200 bg-pine-50 text-pine-800 dark:border-pine-700 dark:bg-pine-900 dark:text-pine-100'
        : '',
      variant === 'error'
        ? 'border-nar-500/30 bg-nar-500/10 text-nar-600 dark:text-red-300'
        : '',
      variant === 'info'
        ? 'border-sand-200 bg-sand-100 text-pine-900 dark:border-pine-800 dark:bg-pine-900 dark:text-sand-100'
        : '',
    ]"
  >
    <slot />
  </div>
</template>
