<script setup lang="ts">
const email = ref('')
const password = ref('')
const submitted = ref(false)
const login = () => { submitted.value = true }
</script>

<template>
  <main class="auth-page"><div class="auth-card"><div class="brand" style="padding:0 0 25px"><div class="brand-mark"><AppIcon name="check" :size="19" :stroke-width="2.7" /></div><div><div class="brand-name">拾光</div><span class="brand-sub">SHIGUANG TODO</span></div></div><h1>欢迎回来</h1><p class="auth-subtitle">登录后继续整理你的每一天。</p><form @submit.prevent="login"><label class="form-label" for="email">邮箱地址</label><input id="email" v-model="email" class="form-control" type="email" required placeholder="you@example.com" /><label class="form-label" for="password" style="margin-top:15px">密码</label><input id="password" v-model="password" class="form-control" type="password" required placeholder="至少 8 位字符" /><div class="auth-row"><label><input type="checkbox" /> 记住我</label><a href="#">忘记密码？</a></div><button class="btn btn-primary auth-submit" type="submit">登录</button><p v-if="submitted" class="auth-success">演示模式：登录成功，正在进入工作区。</p></form><div class="auth-divider"><span>还没有账号？</span><a href="#">立即注册</a></div></div></main>
</template>

<style scoped>
.auth-page { min-height:100vh; display:grid; place-items:center; padding:24px; background:radial-gradient(circle at 15% 10%, var(--accent-soft), transparent 32%), var(--bg); }
.auth-card { width:min(100%, 420px); background:var(--surface); border:1px solid var(--border); border-radius:24px; padding:34px; box-shadow:var(--shadow); }
.auth-card h1 { margin:0; font-size:25px; letter-spacing:-.7px; }
.auth-subtitle { margin:7px 0 26px; color:var(--text-soft); font-size:13px; }
.auth-card form { display:flex; flex-direction:column; }
.auth-row { display:flex; align-items:center; justify-content:space-between; font-size:11px; color:var(--text-soft); padding:12px 0 19px; }
.auth-row a,.auth-divider a { color:var(--accent); font-weight:600; text-decoration:none; }
.auth-submit { width:100%; }
.auth-success { color:var(--success); font-size:12px; text-align:center; margin:13px 0 0; }
.auth-divider { border-top:1px solid var(--border); margin-top:24px; padding-top:19px; display:flex; justify-content:center; gap:5px; color:var(--text-faint); font-size:12px; }
</style>
