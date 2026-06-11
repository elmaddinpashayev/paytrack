<script setup lang="ts">
const { init } = useAuth()
await callOnce(init)

const { theme, apply } = useTheme()

// SSR zamanı cookie-dəki tema dərhal tətbiq olunur (FOUC olmasın deyə)
useHead({
  htmlAttrs: {
    class: computed(() => (theme.value === 'DARK' ? 'dark' : '')),
  },
  script: [
    {
      // SYSTEM seçimi üçün ilk renderdə cihaz temasını yoxlayır
      innerHTML: `(function(){try{var m=document.cookie.match(/(?:^|; )paytrack_theme=([^;]*)/);var t=m?decodeURIComponent(m[1]):'SYSTEM';if(t==='DARK'||(t!=='LIGHT'&&matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`,
      tagPosition: 'head',
    },
  ],
})

onMounted(() => apply(theme.value))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
