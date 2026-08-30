export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  future: {
    compatibilityVersion: 4,
  },
  devtools: { enabled: true },
  modules: ['@nuxtjs/seo'],
  nitro: {
    // Bundle the SEO head runtime so production output does not depend on
    // incomplete traced unhead package symlinks.
    externals: {
      inline: ['unhead', '@unhead/vue'],
    },
  },
  css: ['~/assets/css/main.css'],
  typescript: {
    strict: true,
    typeCheck: true,
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: '拾光 · 协作待办',
      meta: [
        { name: 'description', content: '一款专注、优雅的协作待办应用' },
        { name: 'theme-color', content: '#f8fafc' },
        { name: 'referrer', content: 'no-referrer' },
      ],
    },
  },
  runtimeConfig: {
    // Values are intentionally empty at build time. Nitro maps NUXT_* variables at runtime.
    databaseUrl: '',
    authSecret: '',
    demoMode: false,
    smtp: {
      host: '',
      port: '1025',
      user: '',
      password: '',
      from: '拾光 <hello@shiguang.local>',
    },
    public: {
      appName: '拾光',
      appUrl: '',
    },
  },
})
