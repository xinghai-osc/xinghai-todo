<script setup lang="ts">
defineProps<{ error: { statusCode?: number; message?: string } }>()
</script>

<template>
  <main class="error-page"><div class="empty-icon"><AppIcon name="sparkles" :size="22" /></div><h1>{{ error.statusCode || 404 }}</h1><p>页面暂时找不到了，回到工作区继续吧。</p><NuxtLink to="/" class="btn btn-primary">返回工作区</NuxtLink></main>
</template>

<style scoped>
.error-page { min-height:100vh; display:grid; place-items:center; align-content:center; gap:12px; background:var(--bg); color:var(--text); }
.error-page h1 { font-size:62px; margin:0; letter-spacing:-3px; }
.error-page p { color:var(--text-soft); margin:0 0 9px; }
</style>
