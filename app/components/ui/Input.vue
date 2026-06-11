<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    id: string
    label: string
    type?: string
    autocomplete?: string
    inputmode?:
      | 'text'
      | 'email'
      | 'decimal'
      | 'numeric'
      | 'tel'
      | 'search'
      | 'url'
    error?: string
    required?: boolean
    placeholder?: string
  }>(),
  { type: 'text', autocomplete: undefined, inputmode: undefined, error: '', required: false, placeholder: '' },
)

const model = defineModel<string>({ default: '' })
const errorId = computed(() => `${props.id}-error`)
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      :type="type"
      :autocomplete="autocomplete"
      :inputmode="inputmode"
      :required="required"
      :placeholder="placeholder"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? errorId : undefined"
      class="min-h-12 rounded-xl border border-sand-200 bg-white px-4 text-base text-pine-950 placeholder:text-pine-950/35 focus:border-pine-500 dark:border-pine-800 dark:bg-pine-900 dark:text-sand-50 dark:placeholder:text-sand-50/35"
    >
    <p v-if="error" :id="errorId" class="text-sm text-nar-500" role="alert">
      {{ error }}
    </p>
  </div>
</template>
