<script setup lang="ts">
const { t } = useT()
useHead({ title: `${t('app.name')} — ${t('app.tagline')}` })
</script>

<template>
  <div class="mx-auto w-full max-w-5xl px-4">
    <section class="py-16 text-center lg:py-24">
      <p
        class="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-pine-700 text-3xl font-bold text-white"
        aria-hidden="true"
      >
        ₼
      </p>
      <h1 class="mx-auto max-w-xl text-4xl font-bold tracking-tight lg:text-5xl">
        {{ t('landing.heroTitle') }}
      </h1>
      <p
        class="mx-auto mt-4 max-w-md text-pine-900/70 dark:text-sand-50/70"
      >
        {{ t('landing.heroSubtitle') }}
      </p>
      <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <NuxtLink
          to="/register"
          class="inline-flex min-h-12 items-center justify-center rounded-xl bg-pine-700 px-6 font-semibold text-white hover:bg-pine-600"
        >
          {{ t('landing.ctaRegister') }}
        </NuxtLink>
        <NuxtLink
          to="/login"
          class="inline-flex min-h-12 items-center justify-center rounded-xl bg-pine-100 px-6 font-semibold text-pine-900 hover:bg-pine-200 dark:bg-pine-800 dark:text-sand-50 dark:hover:bg-pine-700"
        >
          {{ t('landing.ctaLogin') }}
        </NuxtLink>
      </div>
    </section>

    <section class="grid gap-4 pb-16 sm:grid-cols-3">
      <UiCard>
        <h2 class="font-semibold">{{ t('landing.featureTrackTitle') }}</h2>
        <p class="mt-1 text-sm text-pine-900/70 dark:text-sand-50/70">
          {{ t('landing.featureTrackText') }}
        </p>
      </UiCard>
      <UiCard>
        <h2 class="font-semibold">{{ t('landing.featureBudgetTitle') }}</h2>
        <p class="mt-1 text-sm text-pine-900/70 dark:text-sand-50/70">
          {{ t('landing.featureBudgetText') }}
        </p>
      </UiCard>
      <UiCard>
        <h2 class="font-semibold">{{ t('landing.featurePrivacyTitle') }}</h2>
        <p class="mt-1 text-sm text-pine-900/70 dark:text-sand-50/70">
          {{ t('landing.featurePrivacyText') }}
        </p>
      </UiCard>
    </section>
  </div>
</template>
