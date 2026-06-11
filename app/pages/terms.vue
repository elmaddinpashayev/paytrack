<script setup lang="ts">
const { t } = useT()
useHead({ title: t('legal.termsTitle') })
</script>

<template>
  <article class="mx-auto w-full max-w-2xl px-4 py-10">
    <h1 class="mb-6 text-2xl font-bold">{{ t('legal.termsTitle') }}</h1>
    <div class="space-y-4 text-sm leading-relaxed text-pine-900/80 dark:text-sand-50/80">
      <p>
        PayTrack şəxsi xərc və gəlirlərin izlənməsi üçün nəzərdə tutulmuş
        vasitədir. Tətbiqdən istifadə etməklə bu şərtləri qəbul etmiş
        olursunuz.
      </p>
      <p>
        Hesabınızın təhlükəsizliyinə görə məsuliyyət daşıyırsınız: şifrənizi
        heç kimlə bölüşməyin və şübhəli aktivlik gördükdə dərhal şifrənizi
        dəyişin.
      </p>
      <p>
        Tətbiqdəki hesablamalar daxil etdiyiniz məlumatlara əsaslanır və
        maliyyə məsləhəti hesab edilmir.
      </p>
      <p>
        Qaydaları pozan və ya sistemin təhlükəsizliyinə xələl gətirməyə
        çalışan hesablar dayandırıla və ya deaktiv edilə bilər.
      </p>
    </div>
  </article>
</template>
