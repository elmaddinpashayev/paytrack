<script setup lang="ts">
const { t } = useT()
useHead({ title: t('legal.privacyTitle') })
</script>

<template>
  <article class="mx-auto w-full max-w-2xl px-4 py-10">
    <h1 class="mb-6 text-2xl font-bold">{{ t('legal.privacyTitle') }}</h1>
    <div class="space-y-4 text-sm leading-relaxed text-pine-900/80 dark:text-sand-50/80">
      <p>
        PayTrack sizin maliyyə məlumatlarınızın məxfiliyini əsas prinsip kimi
        qəbul edir. Daxil etdiyiniz əməliyyatlar, kateqoriyalar və büdcələr
        yalnız sizin hesabınıza bağlıdır və digər istifadəçilərə, o cümlədən
        platforma administratorlarına görünmür.
      </p>
      <p>
        Hesab yaratdıqda adınız, e-poçt ünvanınız və şifrənizin
        kriptoqrafik hash dəyəri saxlanılır. Şifrələr heç vaxt açıq mətn
        şəklində saxlanmır.
      </p>
      <p>
        Sessiya təhlükəsizliyi üçün giriş zamanı IP ünvanı və brauzer
        məlumatı (user-agent) qeyd oluna bilər. Bu məlumatlar yalnız hesab
        təhlükəsizliyinin təmin edilməsi məqsədilə istifadə olunur.
      </p>
      <p>
        Hesabınızı istənilən vaxt parametrlər bölməsindən silə bilərsiniz.
        Silinmə tələbindən sonra şəxsi maliyyə məlumatlarınız hesablamalardan
        çıxarılır.
      </p>
    </div>
  </article>
</template>
