<script setup lang="ts">
import type { ApiSuccess } from '#shared/utils/api'

definePageMeta({ layout: 'app', middleware: 'auth' })
useHead({ title: 'Kateqoriyalar' })

interface Category {
  id: string
  kind: 'SYSTEM' | 'PERSONAL'
  name: string
  icon: string
  color: string
  flow: 'EXPENSE' | 'INCOME' | 'BOTH'
  isActive: boolean
  sortOrder: number
}

const emptyForm = {
  name: '',
  icon: 'circle',
  color: '#2e7d63',
  flow: 'EXPENSE',
  sortOrder: 0,
  isActive: true,
}

const form = reactive({ ...emptyForm })
const editingId = ref<string | null>(null)
const error = ref('')
const success = ref('')
const loading = ref(false)

const { data, pending, refresh } = await useFetch<ApiSuccess<Category[]>>('/api/categories')
const categories = computed(() => data.value?.data ?? [])
const systemCategories = computed(() => categories.value.filter((item) => item.kind === 'SYSTEM'))
const personalCategories = computed(() => categories.value.filter((item) => item.kind === 'PERSONAL'))

function resetForm() {
  Object.assign(form, emptyForm)
  editingId.value = null
}

function editCategory(category: Category) {
  Object.assign(form, {
    name: category.name,
    icon: category.icon,
    color: category.color,
    flow: category.flow,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
  })
  editingId.value = category.id
}

async function saveCategory() {
  loading.value = true
  error.value = ''
  success.value = ''
  try {
    if (editingId.value) {
      await $fetch(`/api/categories/${editingId.value}`, { method: 'PATCH', body: form })
      success.value = 'Kateqoriya yeniləndi.'
    } else {
      await $fetch('/api/categories', { method: 'POST', body: form })
      success.value = 'Şəxsi kateqoriya yaradıldı.'
    }
    resetForm()
    await refresh()
  } catch {
    error.value = 'Kateqoriya yadda saxlanmadı.'
  } finally {
    loading.value = false
  }
}

async function archiveCategory(category: Category) {
  if (!confirm(`${category.name} kateqoriyasını deaktiv etmək istəyirsiniz?`)) return
  await $fetch(`/api/categories/${category.id}`, { method: 'DELETE' })
  await refresh()
}

function flowLabel(flow: Category['flow']) {
  if (flow === 'EXPENSE') return 'Xərc'
  if (flow === 'INCOME') return 'Gəlir'
  return 'Hər ikisi'
}
</script>

<template>
  <div class="grid gap-5">
    <header>
      <h1 class="text-2xl font-bold">Kateqoriyalar</h1>
      <p class="text-sm text-pine-900/65 dark:text-sand-100/65">
        Sistem kateqoriyaları bütün istifadəçilərə görünür. Şəxsi kateqoriyaları özünüz idarə edə bilərsiniz.
      </p>
    </header>

    <UiAlert v-if="success" variant="success">{{ success }}</UiAlert>
    <UiAlert v-if="error" variant="error">{{ error }}</UiAlert>

    <div class="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
      <UiCard>
        <h2 class="mb-4 font-semibold">{{ editingId ? 'Kateqoriyanı redaktə et' : 'Yeni şəxsi kateqoriya' }}</h2>
        <form class="grid gap-4" @submit.prevent="saveCategory">
          <UiInput id="category-name" v-model="form.name" label="Ad" required />
          <div class="grid grid-cols-2 gap-3">
            <UiInput id="category-icon" v-model="form.icon" label="İkon adı" required />
            <label class="grid gap-1.5 text-sm font-medium">
              Rəng
              <input v-model="form.color" type="color" class="min-h-12 w-full rounded-xl border border-sand-200 bg-white p-2 dark:border-pine-800 dark:bg-pine-900">
            </label>
          </div>
          <label class="grid gap-1.5 text-sm font-medium">
            Növ
            <select v-model="form.flow" class="min-h-12 rounded-xl border border-sand-200 bg-white px-4 dark:border-pine-800 dark:bg-pine-900">
              <option value="EXPENSE">Xərc</option>
              <option value="INCOME">Gəlir</option>
              <option value="BOTH">Hər ikisi</option>
            </select>
          </label>
          <label class="flex min-h-12 items-center gap-3 rounded-xl border border-sand-200 px-4 dark:border-pine-800">
            <input v-model="form.isActive" type="checkbox" class="size-5">
            Aktiv kateqoriya
          </label>
          <div class="flex flex-wrap gap-2">
            <UiButton type="submit" :loading="loading">{{ editingId ? 'Yenilə' : 'Yarat' }}</UiButton>
            <UiButton v-if="editingId" variant="secondary" @click="resetForm">Ləğv et</UiButton>
          </div>
        </form>
      </UiCard>

      <div class="grid gap-5">
        <UiCard>
          <h2 class="mb-4 font-semibold">Şəxsi kateqoriyalar</h2>
          <div v-if="pending" class="h-32 animate-pulse rounded-xl bg-sand-100 dark:bg-pine-800" />
          <div v-else-if="personalCategories.length === 0" class="rounded-xl border border-dashed border-sand-200 p-4 text-sm dark:border-pine-800">
            Şəxsi kateqoriya yoxdur. Yuxarıdakı formadan ilk kateqoriyanızı yaradın.
          </div>
          <div v-else class="grid gap-3 sm:grid-cols-2">
            <article v-for="category in personalCategories" :key="category.id" class="rounded-xl border border-sand-200 p-4 dark:border-pine-800">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="font-semibold">{{ category.name }}</p>
                  <p class="text-sm text-pine-900/60 dark:text-sand-100/60">
                    {{ flowLabel(category.flow) }} · {{ category.isActive ? 'Aktiv' : 'Deaktiv' }}
                  </p>
                </div>
                <span class="size-5 rounded-full" :style="{ backgroundColor: category.color }" />
              </div>
              <div class="mt-4 flex flex-wrap gap-2">
                <UiButton variant="secondary" @click="editCategory(category)">Redaktə et</UiButton>
                <UiButton variant="danger" @click="archiveCategory(category)">Deaktiv et</UiButton>
              </div>
            </article>
          </div>
        </UiCard>

        <UiCard>
          <h2 class="mb-4 font-semibold">Sistem kateqoriyaları</h2>
          <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="category in systemCategories" :key="category.id" class="flex items-center gap-3 rounded-xl border border-sand-200 p-3 dark:border-pine-800">
              <span class="size-4 rounded-full" :style="{ backgroundColor: category.color }" />
              <div class="min-w-0">
                <p class="truncate font-medium">{{ category.name }}</p>
                <p class="text-xs text-pine-900/60 dark:text-sand-100/60">{{ flowLabel(category.flow) }}</p>
              </div>
            </div>
          </div>
        </UiCard>
      </div>
    </div>
  </div>
</template>
