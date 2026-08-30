<script setup lang="ts">
const route = useRoute()
const unlocked = ref(false)
const password = ref('')
const nickname = ref('')
const error = ref('')
const unlock = () => { if (password.value === 'shiguang' || !password.value) { unlocked.value = true } else error.value = '密码不正确，请重试' }
</script>

<template>
  <main class="share-page"><div v-if="!unlocked" class="share-lock-card"><div class="share-lock-icon"><AppIcon name="lock" :size="25" /></div><div class="share-overline">有人与你分享了一个清单</div><h1>项目协作空间</h1><p>输入访问密码后，即可查看和协作完成这个清单。</p><form @submit.prevent="unlock"><label class="form-label" for="share-password">访问密码</label><input id="share-password" v-model="password" class="form-control" type="password" placeholder="请输入密码（演示密码：shiguang）" /><p v-if="error" class="share-error">{{ error }}</p><button class="btn btn-primary" style="width:100%;margin-top:15px" type="submit">解锁清单</button></form><div class="share-foot">分享链接 · {{ route.params.token }}</div></div><div v-else class="share-lock-card unlocked"><div class="share-unlocked-top"><div class="avatar large">林</div><div><div class="share-overline">来自 林晓晓 的分享</div><h1>项目协作空间</h1></div><span class="share-badge">可编辑</span></div><div class="guest-name"><label class="form-label" for="nickname">你的昵称</label><input id="nickname" v-model="nickname" class="form-control" placeholder="让协作者知道是谁完成了任务" /></div><div class="guest-task"><button class="todo-check" :class="{ done: true }"><AppIcon name="check" :size="13" :stroke-width="3" /></button><div><strong>完成产品原型设计</strong><span>2 / 3 个子任务已完成 · 今天</span></div></div><div class="guest-task"><button class="todo-check"><span /></button><div><strong>整理本周会议记录</strong><span>明天 · 中优先级</span></div></div><button class="btn btn-primary" style="width:100%;margin-top:17px"><AppIcon name="plus" :size="15" />添加任务</button><div class="share-foot">你正在以访客身份协作 · 退出分享</div></div></main>
</template>

<style scoped>
.share-page { min-height:100vh; display:grid; place-items:center; padding:24px; background:radial-gradient(circle at 80% 0%, var(--accent-soft), transparent 36%), var(--bg); }
.share-lock-card { width:min(100%,430px); padding:35px; background:var(--surface); border:1px solid var(--border); border-radius:24px; box-shadow:var(--shadow); }
.share-lock-icon { width:54px;height:54px;border-radius:17px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;margin-bottom:21px; }
.share-overline { font-size:11px;color:var(--accent);font-weight:700;letter-spacing:.5px;margin-bottom:6px; }
.share-lock-card h1 { font-size:25px;margin:0;letter-spacing:-.7px; }
.share-lock-card p { color:var(--text-soft);font-size:13px;line-height:1.6;margin:9px 0 24px; }
.share-foot { color:var(--text-faint);font-size:10px;text-align:center;margin-top:22px; }
.share-error { color:var(--danger) !important;font-size:11px !important;margin:7px 0 0 !important; }
.share-unlocked-top { display:flex;align-items:center;gap:12px;position:relative;margin-bottom:24px; }
.share-unlocked-top .share-badge { margin-left:auto;align-self:flex-start; }
.share-unlocked-top h1 { font-size:20px; }
.guest-name { border-top:1px solid var(--border);padding-top:18px; }
.guest-task { display:flex;align-items:center;gap:11px;padding:14px 0;border-bottom:1px solid var(--border); }
.guest-task strong { display:block;font-size:13px; }
.guest-task span { display:block;font-size:10px;color:var(--text-faint);margin-top:4px; }
</style>
