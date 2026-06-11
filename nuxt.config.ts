import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-06-01',

  future: {
    compatibilityVersion: 4,
  },

  modules: ['@nuxt/eslint'],

  devtools: { enabled: false },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  app: {
    head: {
      htmlAttrs: { lang: 'az' },
      title: 'PayTrack',
      meta: [
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1, viewport-fit=cover',
        },
        {
          name: 'description',
          content: 'Şəxsi xərc və gəlirlərinizi idarə edin',
        },
        { name: 'theme-color', content: '#11433c' },
      ],
    },
  },

  runtimeConfig: {
    // Yalnız server tərəfində istifadə olunur, client-ə göndərilmir
    authSecret: '',
    emailProvider: 'console',
    emailFrom: 'no-reply@paytrack.az',
    cronSecret: '',
    public: {
      appUrl: 'http://localhost:3000',
    },
  },

  nitro: {
    // Vercel mühitində avtomatik olaraq vercel preset seçilir
  },
})
