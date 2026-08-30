export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  future: {
    compatibilityVersion: 4,
  },
  devtools: { enabled: true },
  modules: ['@nuxtjs/seo'],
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
    databaseUrl: process.env.DATABASE_URL || '',
    smtp: {
      host: process.env.SMTP_HOST || '',
      port: process.env.SMTP_PORT || '1025',
      user: process.env.SMTP_USER || '',
      password: process.env.SMTP_PASSWORD || '',
      from: process.env.SMTP_FROM || '拾光 <hello@shiguang.local>',
    },
    public: {
      appName: '拾光',
      appUrl: process.env.APP_URL || 'http://localhost:3000',
    },
  },
})
