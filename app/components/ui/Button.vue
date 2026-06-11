<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: 'button' | 'submit'
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
    loading?: boolean
    block?: boolean
  }>(),
  { type: 'button', variant: 'primary', loading: false, block: false },
)
</script>

<template>
  <button
    :type="type"
    :disabled="loading"
    :class="[
      'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors disabled:opacity-60',
      block ? 'w-full' : '',
      variant === 'primary'
        ? 'bg-pine-700 text-white hover:bg-pine-600 active:bg-pine-800'
        : '',
      variant === 'secondary'
        ? 'bg-pine-100 text-pine-900 hover:bg-pine-200 dark:bg-pine-800 dark:text-sand-50 dark:hover:bg-pine-700'
        : '',
      variant === 'danger'
        ? 'bg-nar-500 text-white hover:bg-nar-600'
        : '',
      variant === 'ghost'
        ? 'bg-transparent text-pine-800 hover:bg-pine-50 dark:text-sand-100 dark:hover:bg-pine-900'
        : '',
    ]"
  >
    <span
      v-if="loading"
      class="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
