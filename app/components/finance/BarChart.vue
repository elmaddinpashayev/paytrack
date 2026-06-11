<script setup lang="ts">
const props = defineProps<{
  items: Array<{ label: string; value: number; secondaryValue?: number }>
  valueLabel?: string
  secondaryLabel?: string
}>()

const maxValue = computed(() =>
  Math.max(
    1,
    ...props.items.flatMap((item) => [item.value, item.secondaryValue ?? 0]),
  ),
)
</script>

<template>
  <div class="w-full overflow-hidden">
    <div v-if="items.length === 0" class="rounded-xl border border-dashed border-sand-200 p-4 text-sm text-pine-900/70 dark:border-pine-800 dark:text-sand-100/70">
      Bu dövr üçün qrafik məlumatı yoxdur.
    </div>
    <div v-else class="flex flex-col gap-3">
      <div v-for="item in items" :key="item.label" class="grid gap-1">
        <div class="flex items-center justify-between gap-2 text-sm">
          <span class="min-w-0 truncate font-medium">{{ item.label }}</span>
          <span class="shrink-0 tabular-nums">{{ formatMoney(item.value) }}</span>
        </div>
        <div class="h-3 overflow-hidden rounded-full bg-sand-100 dark:bg-pine-800">
          <div
            class="h-full rounded-full bg-pine-600"
            :style="{ width: `${Math.max(2, (item.value / maxValue) * 100)}%` }"
          />
        </div>
        <div v-if="item.secondaryValue !== undefined" class="h-3 overflow-hidden rounded-full bg-sand-100 dark:bg-pine-800">
          <div
            class="h-full rounded-full bg-nar-500"
            :style="{ width: `${Math.max(2, (item.secondaryValue / maxValue) * 100)}%` }"
          />
        </div>
      </div>
      <div v-if="secondaryLabel" class="flex flex-wrap gap-3 text-xs text-pine-900/70 dark:text-sand-100/70">
        <span><span class="mr-1 inline-block size-2 rounded-full bg-pine-600" />{{ valueLabel || 'Gəlir' }}</span>
        <span><span class="mr-1 inline-block size-2 rounded-full bg-nar-500" />{{ secondaryLabel }}</span>
      </div>
    </div>
  </div>
</template>
