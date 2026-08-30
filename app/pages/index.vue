<script setup lang="ts">
import type { ColorMode, Priority, ThemeName, Todo } from '~~/shared/types'

const { theme, colorMode, setTheme, setColorMode } = useTheme()
const store = useTodoStore()
const {
  lists, selectedListId, smartView, search, priorityFilter, selectedTodoId, selectedTodo,
  visibleTodos, activeTodos, completedTodos, addTodo, toggleTodo, updateTodo, deleteTodo,
  addSubtask, toggleSubtask, createList,
} = store

const sidebarOpen = ref(false)
const quickAddOpen = ref(false)
const settingsOpen = ref(false)
const shareOpen = ref(false)
const createListOpen = ref(false)
const shareTarget = ref<'list' | 'todo'>('list')
const sharePermission = ref<'read' | 'edit'>('edit')
const sharePassword = ref('')
const shareExpiry = ref('never')
const quickAddListId = ref('inbox')
const quickAddPriority = ref<Priority>('none')
const newTaskTitle = ref('')
const newListName = ref('')
const subtaskTitle = ref('')
const copied = ref(false)
const toast = ref('')

const todayLabel = '2026年8月30日 星期日'
const activeCount = computed(() => activeTodos.value.length)
const completeCount = computed(() => completedTodos.value.length)
const completionRate = computed(() => Math.round((completeCount.value / Math.max(activeCount.value + completeCount.value, 1)) * 100))
const currentHeading = computed(() => {
  if (smartView.value === 'today') return '今天'
  if (smartView.value === 'upcoming') return '即将到期'
  if (smartView.value === 'completed') return '已完成'
  if (selectedListId.value !== 'all') return lists.value.find(item => item.id === selectedListId.value)?.name || '收件箱'
  return '我的任务'
})
const headingDescription = computed(() => {
  if (smartView.value === 'today') return '今天要完成的事情，一件一件来。'
  if (smartView.value === 'upcoming') return '提前看见接下来几天的安排。'
  if (smartView.value === 'completed') return '回顾那些已经完成的小小成就。'
  return '把注意力放在真正重要的事情上。'
})
const selectedListName = computed(() => lists.value.find(item => item.id === (selectedTodo.value?.listId || ''))?.name || '收件箱')
const groupedTodos = computed(() => {
  const groups: { today: Todo[]; upcoming: Todo[]; noDate: Todo[]; completed: Todo[] } = { today: [], upcoming: [], noDate: [], completed: [] }
  for (const todo of visibleTodos.value) {
    if (todo.completed) groups.completed.push(todo)
    else if (todo.dueDate === '2026-08-30') groups.today.push(todo)
    else if (todo.dueDate) groups.upcoming.push(todo)
    else groups.noDate.push(todo)
  }
  return groups
})

const showToast = (message: string) => {
  toast.value = message
  window.setTimeout(() => { toast.value = '' }, 2200)
}
const selectSmartView = (view: typeof smartView.value) => {
  smartView.value = view
  selectedListId.value = 'all'
  sidebarOpen.value = false
}
const selectList = (id: string) => {
  selectedListId.value = id
  smartView.value = 'inbox'
  sidebarOpen.value = false
}
const submitQuickAdd = () => {
  const todo = addTodo(newTaskTitle.value, quickAddListId.value, quickAddPriority.value)
  if (todo) {
    newTaskTitle.value = ''
    quickAddPriority.value = 'none'
    quickAddOpen.value = false
    showToast('任务已添加')
  }
}
const submitList = () => {
  if (!newListName.value.trim()) return
  createList(newListName.value)
  newListName.value = ''
  createListOpen.value = false
  showToast('清单已创建')
}
const closeDetail = () => { selectedTodoId.value = null }
const addDetailSubtask = () => {
  if (!selectedTodo.value) return
  addSubtask(selectedTodo.value.id, subtaskTitle.value)
  subtaskTitle.value = ''
}
const removeSelectedTodo = () => {
  if (!selectedTodo.value) return
  deleteTodo(selectedTodo.value.id)
  showToast('任务已移入回收站')
}
const shareLink = computed(() => `https://shiguang.app/s/demo-${shareTarget.value}-7f3a`)
const copyShareLink = async () => {
  await navigator.clipboard?.writeText(shareLink.value)
  copied.value = true
  showToast('分享链接已复制')
  window.setTimeout(() => { copied.value = false }, 1800)
}
const formatDue = (date?: string) => {
  if (!date) return ''
  if (date === '2026-08-30') return '今天'
  if (date === '2026-09-01') return '9月1日'
  if (date === '2026-09-02') return '9月2日'
  return date
}
const priorityLabel = (priority: Priority) => ({ high: '高优先级', medium: '中优先级', low: '低优先级', none: '' })[priority]
const listForTodo = (todo: Todo) => lists.value.find(item => item.id === todo.listId)
const taskCount = (listId: string) => todos.value.filter(todo => todo.listId === listId && !todo.completed).length
const todos = store.todos

const openShare = (target: 'list' | 'todo') => {
  shareTarget.value = target
  sharePermission.value = 'edit'
  sharePassword.value = ''
  shareExpiry.value = 'never'
  shareOpen.value = true
}
const saveShare = () => {
  shareOpen.value = false
  showToast(`${sharePermission.value === 'edit' ? '可编辑' : '只读'}分享链接已保存${sharePassword.value ? '，已启用密码保护' : ''}`)
}
</script>

<template>
  <div class="app-shell">
    <div v-if="sidebarOpen" class="scrim" aria-hidden="true" @click="sidebarOpen = false" />
    <aside class="sidebar" :class="{ open: sidebarOpen }">
      <div class="brand">
        <div class="brand-mark"><AppIcon name="check" :size="19" :stroke-width="2.7" /></div>
        <div><div class="brand-name">拾光</div><span class="brand-sub">SHIGUANG TODO</span></div>
      </div>

      <div class="sidebar-section">
        <div class="section-label">智能视图</div>
        <button class="nav-item" :class="{ active: smartView === 'inbox' && selectedListId === 'all' }" @click="selectSmartView('inbox')"><AppIcon name="inbox" :size="17" /><span>收件箱</span><span class="count">{{ activeCount }}</span></button>
        <button class="nav-item" :class="{ active: smartView === 'today' }" @click="selectSmartView('today')"><AppIcon name="calendar" :size="17" /><span>今天</span><span class="count">{{ todos.filter(t => t.dueDate === '2026-08-30' && !t.completed).length }}</span></button>
        <button class="nav-item" :class="{ active: smartView === 'upcoming' }" @click="selectSmartView('upcoming')"><AppIcon name="clock" :size="17" /><span>即将到期</span><span class="count">{{ todos.filter(t => !!t.dueDate && t.dueDate > '2026-08-30' && !t.completed).length }}</span></button>
        <button class="nav-item" :class="{ active: smartView === 'completed' }" @click="selectSmartView('completed')"><AppIcon name="circleCheck" :size="17" /><span>已完成</span><span class="count">{{ completeCount }}</span></button>
      </div>

      <div class="sidebar-section">
        <div class="section-label">我的清单</div>
        <button v-for="list in lists" :key="list.id" class="list-item" :class="{ active: selectedListId === list.id }" @click="selectList(list.id)">
          <span class="list-dot" :style="{ background: list.color }" />
          <span class="list-name">{{ list.name }}</span><span class="count">{{ taskCount(list.id) }}</span>
        </button>
        <button class="add-list" @click="createListOpen = true"><AppIcon name="plus" :size="15" /><span>新建清单</span></button>
      </div>

      <div class="sidebar-bottom">
        <button class="nav-item" @click="settingsOpen = true"><AppIcon name="settings" :size="17" /><span>设置</span></button>
        <button class="nav-item"><AppIcon name="help" :size="17" /><span>帮助中心</span></button>
        <div class="profile-mini"><div class="avatar">林</div><div><div class="profile-name">林晓晓</div><div class="profile-email">xiaoxiao@example.com</div></div><AppIcon name="ellipsis" :size="16" style="margin-left:auto;color:var(--text-faint)" /></div>
      </div>
    </aside>

    <div class="main-wrap">
      <header class="topbar">
        <button class="icon-button mobile-menu" aria-label="打开菜单" @click="sidebarOpen = true"><AppIcon name="menu" :size="20" /></button>
        <div class="breadcrumb"><span>工作区</span><AppIcon name="chevronRight" :size="13" /><strong>{{ currentHeading }}</strong></div>
        <div class="top-actions">
          <button class="icon-button" aria-label="切换主题" title="切换主题" @click="settingsOpen = true"><AppIcon :name="colorMode === 'dark' ? 'moon' : 'sun'" :size="18" /></button>
          <button class="icon-button" aria-label="分享" title="分享当前清单" @click="openShare('list')"><AppIcon name="share" :size="18" /></button>
          <button class="icon-button" aria-label="通知"><AppIcon name="bell" :size="18" /><span class="notification-dot" /></button>
          <div class="avatar" style="margin-left:5px">林</div>
        </div>
      </header>

      <main class="content">
        <div class="welcome"><div><div class="eyebrow">星期日，早上好 ☀️</div><h1 class="page-title">{{ currentHeading }}</h1><p class="page-subtitle">{{ headingDescription }}</p></div><div class="date-chip"><AppIcon name="calendar" :size="14" />{{ todayLabel }}</div></div>

        <div class="progress-card card">
          <div class="progress-ring" :style="{ background: `conic-gradient(var(--accent) 0 ${completionRate}%, color-mix(in srgb, var(--accent) 12%, var(--surface-muted)) ${completionRate}% 100%)` }"><span>{{ completionRate }}%</span></div>
          <div class="progress-copy"><p class="progress-title">今日进度</p><p class="progress-note">不错的开始，继续保持专注。</p></div>
          <div class="progress-stats"><div class="progress-stat"><strong>{{ activeCount }}</strong><span>待完成</span></div><div class="progress-stat"><strong>{{ completeCount }}</strong><span>已完成</span></div></div>
        </div>

        <div class="dashboard-grid">
          <section>
            <div class="workspace-head"><h2 class="workspace-title">任务列表</h2><span class="task-count">{{ visibleTodos.length }} 项</span><div class="filter-row"><label class="search-box"><AppIcon name="search" :size="14" /><input v-model="search" placeholder="搜索任务..." aria-label="搜索任务" /></label><select v-model="priorityFilter" class="filter-pill" aria-label="按优先级筛选"><option value="all">全部优先级</option><option value="high">高优先级</option><option value="medium">中优先级</option><option value="low">低优先级</option></select><button class="filter-pill" title="排序"><AppIcon name="arrow" :size="14" />排序</button></div></div>
            <div class="task-card card">
              <template v-if="visibleTodos.length">
                <template v-if="groupedTodos.today.length"><div class="task-group-label">今天 <span style="font-weight:500;color:var(--text-faint)">{{ groupedTodos.today.length }}</span></div><TodoRow v-for="todo in groupedTodos.today" :key="todo.id" :todo="todo" :list="listForTodo(todo)" @toggle="toggleTodo(todo.id)" @select="selectedTodoId = todo.id" @delete="deleteTodo(todo.id)" /></template>
                <template v-if="groupedTodos.upcoming.length"><div class="task-group-label">接下来 <span style="font-weight:500;color:var(--text-faint)">{{ groupedTodos.upcoming.length }}</span></div><TodoRow v-for="todo in groupedTodos.upcoming" :key="todo.id" :todo="todo" :list="listForTodo(todo)" @toggle="toggleTodo(todo.id)" @select="selectedTodoId = todo.id" @delete="deleteTodo(todo.id)" /></template>
                <template v-if="groupedTodos.noDate.length"><div class="task-group-label">稍后处理 <span style="font-weight:500;color:var(--text-faint)">{{ groupedTodos.noDate.length }}</span></div><TodoRow v-for="todo in groupedTodos.noDate" :key="todo.id" :todo="todo" :list="listForTodo(todo)" @toggle="toggleTodo(todo.id)" @select="selectedTodoId = todo.id" @delete="deleteTodo(todo.id)" /></template>
                <template v-if="groupedTodos.completed.length"><div class="task-group-label">已完成 <span style="font-weight:500;color:var(--text-faint)">{{ groupedTodos.completed.length }}</span></div><TodoRow v-for="todo in groupedTodos.completed" :key="todo.id" :todo="todo" :list="listForTodo(todo)" @toggle="toggleTodo(todo.id)" @select="selectedTodoId = todo.id" @delete="deleteTodo(todo.id)" /></template>
              </template>
              <div v-else class="empty-state"><div class="empty-icon"><AppIcon name="sparkles" :size="20" /></div><strong>这里还没有任务</strong><p>换个筛选条件，或添加一个新的任务吧。</p></div>
              <button class="add-task" @click="quickAddOpen = true"><span class="plus-circle"><AppIcon name="plus" :size="14" /></span><span>添加一个新任务...</span><span style="margin-left:auto;font-size:11px;color:var(--text-faint)">⌘ N</span></button>
            </div>
          </section>

          <aside class="side-column">
            <div class="side-card card"><div class="side-card-head"><h3 class="side-card-title">本周概览</h3><button class="side-card-link">查看详情</button></div><div class="ring-summary"><div class="mini-ring"><strong>72%</strong></div><div class="summary-copy"><strong>保持这个节奏</strong><span>本周完成了 24 个任务</span></div></div><div class="week-bars"><div v-for="(height, index) in [42, 64, 52, 82, 58, 73, 32]" :key="index" class="bar-wrap"><div class="bar" :class="{ active: index === 3 }" :style="{ height: `${height}%` }" /><span>{{ ['一','二','三','四','五','六','日'][index] }}</span></div></div></div>
            <div class="side-card card"><div class="side-card-head"><h3 class="side-card-title">快速入口</h3><AppIcon name="more" :size="16" style="color:var(--text-faint)" /></div><button class="nav-item" style="padding-left:0" @click="selectSmartView('today')"><AppIcon name="calendar" :size="16" style="color:var(--accent)" /><span>今天要做的事</span><AppIcon name="chevronRight" :size="14" style="margin-left:auto" /></button><button class="nav-item" style="padding-left:0" @click="selectSmartView('upcoming')"><AppIcon name="clock" :size="16" style="color:var(--warning)" /><span>即将到期</span><AppIcon name="chevronRight" :size="14" style="margin-left:auto" /></button><button class="nav-item" style="padding-left:0" @click="settingsOpen = true"><AppIcon name="sliders" :size="16" style="color:var(--success)" /><span>偏好设置</span><AppIcon name="chevronRight" :size="14" style="margin-left:auto" /></button></div>
            <div class="share-highlight"><p>和朋友一起，把事情做完。</p><small>创建一个分享链接，邀请他人共同编辑。</small><button class="share-button-light" @click="openShare('list')"><AppIcon name="link" :size="14" />管理分享链接</button></div>
          </aside>
        </div>
      </main>
    </div>

    <nav class="mobile-bottom-nav"><button class="bottom-item active" @click="selectSmartView('inbox')"><AppIcon name="inbox" :size="19" /><span>任务</span></button><button class="bottom-item" @click="selectSmartView('today')"><AppIcon name="calendar" :size="19" /><span>今天</span></button><button class="bottom-add" aria-label="添加任务" @click="quickAddOpen = true"><AppIcon name="plus" :size="21" /></button><button class="bottom-item" @click="openShare('list')"><AppIcon name="share" :size="19" /><span>协作</span></button><button class="bottom-item" @click="settingsOpen = true"><AppIcon name="settings" :size="19" /><span>设置</span></button></nav>

    <div v-if="quickAddOpen" class="overlay" @click.self="quickAddOpen = false"><div class="modal"><div class="modal-head"><h2>添加新任务</h2><button class="close-button" aria-label="关闭" @click="quickAddOpen = false"><AppIcon name="x" :size="18" /></button></div><form class="modal-body" @submit.prevent="submitQuickAdd"><div class="form-field"><label class="form-label" for="task-title">任务名称</label><input id="task-title" v-model="newTaskTitle" class="form-control" autofocus placeholder="例如：准备周一的演示" /></div><div class="form-grid"><div class="form-field"><label class="form-label" for="task-list">所属清单</label><select id="task-list" v-model="quickAddListId" class="form-control"><option v-for="list in lists" :key="list.id" :value="list.id">{{ list.name }}</option></select></div><div class="form-field"><label class="form-label" for="task-priority">优先级</label><select id="task-priority" v-model="quickAddPriority" class="form-control"><option value="none">无优先级</option><option value="high">高优先级</option><option value="medium">中优先级</option><option value="low">低优先级</option></select></div></div><div class="modal-actions"><button type="button" class="btn btn-secondary" @click="quickAddOpen = false">取消</button><button type="submit" class="btn btn-primary"><AppIcon name="plus" :size="15" />添加任务</button></div></form></div></div>

    <div v-if="createListOpen" class="overlay" @click.self="createListOpen = false"><div class="modal"><div class="modal-head"><h2>创建新清单</h2><button class="close-button" aria-label="关闭" @click="createListOpen = false"><AppIcon name="x" :size="18" /></button></div><form class="modal-body" @submit.prevent="submitList"><div class="form-field"><label class="form-label" for="list-name">清单名称</label><input id="list-name" v-model="newListName" class="form-control" autofocus placeholder="例如：旅行计划" /></div><div class="modal-actions"><button type="button" class="btn btn-secondary" @click="createListOpen = false">取消</button><button type="submit" class="btn btn-primary">创建清单</button></div></form></div></div>

    <div v-if="shareOpen" class="overlay" @click.self="shareOpen = false"><div class="modal wide"><div class="modal-head"><div><h2>分享{{ shareTarget === 'list' ? '清单' : '任务' }}</h2><div style="font-size:11px;color:var(--text-faint);margin-top:4px">创建独立链接，随时收回访问权限</div></div><button class="close-button" aria-label="关闭" @click="shareOpen = false"><AppIcon name="x" :size="18" /></button></div><div class="modal-body"><div class="form-grid"><div class="form-field"><label class="form-label">分享范围</label><select v-model="shareTarget" class="form-control"><option value="list">整个清单 · {{ currentHeading }}</option><option value="todo" :disabled="!selectedTodo">当前任务{{ selectedTodo ? ` · ${selectedTodo.title}` : '（请先选择任务）' }}</option></select></div><div class="form-field"><label class="form-label">链接名称</label><input class="form-control" value="项目协作链接" /></div></div><div class="form-field"><label class="form-label">访问权限</label><div style="display:flex;gap:9px"><button class="mode-option" :class="{ selected: sharePermission === 'edit' }" style="flex:1;text-align:left" @click="sharePermission = 'edit'"><strong style="display:block">可编辑</strong><span>对方可以添加、完成和修改任务</span></button><button class="mode-option" :class="{ selected: sharePermission === 'read' }" style="flex:1;text-align:left" @click="sharePermission = 'read'"><strong style="display:block">只读</strong><span>仅查看当前授权范围</span></button></div></div><div class="form-field"><label class="form-label">访问密码 <span style="color:var(--text-faint);font-weight:400">· 可选</span></label><div style="display:flex;gap:8px"><input v-model="sharePassword" class="form-control" type="password" placeholder="留空则无需密码" /><select v-model="shareExpiry" class="form-control" style="max-width:150px"><option value="never">永不过期</option><option value="7d">7天后过期</option><option value="30d">30天后过期</option></select></div></div><div class="share-item" style="margin-top:5px"><div class="share-badge"><AppIcon name="lock" :size="12" /> 已保护</div><div class="share-item-copy"><strong>项目协作链接</strong><span>{{ shareLink }}</span></div><button class="btn btn-secondary" style="min-height:32px;padding:0 10px" @click="copyShareLink"><AppIcon :name="copied ? 'check' : 'copy'" :size="14" />{{ copied ? '已复制' : '复制' }}</button></div><div class="modal-actions"><button class="btn btn-secondary" @click="shareOpen = false">关闭</button><button class="btn btn-primary" @click="showToast('分享链接已更新')"><AppIcon name="share" :size="14" />保存链接设置</button></div></div></div></div>

    <div v-if="settingsOpen" class="overlay" @click.self="settingsOpen = false"><div class="modal"><div class="modal-head"><div><h2>偏好设置</h2><div style="font-size:11px;color:var(--text-faint);margin-top:4px">自定义你的拾光体验</div></div><button class="close-button" aria-label="关闭" @click="settingsOpen = false"><AppIcon name="x" :size="18" /></button></div><div class="modal-body"><div class="form-field"><label class="form-label">视觉主题</label><div class="theme-options"><button v-for="option in ([['clear','现代清爽','蓝紫 · 专注'] , ['mono','极简黑白','克制 · 安静'], ['vivid','活力多彩','明亮 · 生动']] as [ThemeName,string,string][])" :key="option[0]" class="theme-option" :class="{ selected: theme === option[0] }" @click="setTheme(option[0])"><div class="theme-preview" :class="option[0]"><div class="tp-side" /><div class="tp-main"><div class="tp-line" /><div class="tp-line" /><div class="tp-line" /></div></div><strong>{{ option[1] }}</strong><span>{{ option[2] }}</span></button></div></div><div class="form-field"><label class="form-label">显示模式</label><div class="mode-options"><button v-for="option in ([['light','浅色','sun'], ['dark','深色','moon'], ['system','跟随系统','settings']] as [ColorMode,string,string][])" :key="option[0]" class="mode-option" :class="{ selected: colorMode === option[0] }" @click="setColorMode(option[0])"><AppIcon :name="option[2]" :size="14" />{{ option[1] }}</button></div></div><div class="form-field"><label class="form-label">账号与安全</label><div class="share-item"><div class="avatar large">林</div><div class="share-item-copy"><strong>林晓晓</strong><span>xiaoxiao@example.com · 已验证</span></div><button class="btn btn-secondary">管理</button></div></div><div class="modal-actions"><button class="btn btn-primary" @click="settingsOpen = false">完成</button></div></div></div></div>

    <div v-if="selectedTodo" class="overlay" style="background:rgba(20,21,32,.16);z-index:40" @click.self="closeDetail"><aside class="detail-panel" @click.stop><div class="detail-head"><div><small>任务详情 · {{ selectedListName }}</small><div style="font-size:11px;color:var(--text-faint);margin-top:4px">{{ selectedTodo.completed ? '已完成' : '进行中' }}</div></div><button class="close-button" aria-label="关闭详情" @click="closeDetail"><AppIcon name="x" :size="18" /></button></div><div class="detail-content"><div class="detail-title-row"><button class="todo-check" :class="{ done: selectedTodo.completed }" @click="toggleTodo(selectedTodo.id)"><AppIcon v-if="selectedTodo.completed" name="check" :size="13" :stroke-width="3" /></button><h2 class="detail-title" :class="{ done: selectedTodo.completed }">{{ selectedTodo.title }}</h2></div><textarea class="detail-note" :value="selectedTodo.notes" placeholder="添加备注，记录更多细节..." @input="updateTodo(selectedTodo.id, { notes: ($event.target as HTMLTextAreaElement).value })" /><div class="detail-section"><div class="detail-section-title"><AppIcon name="sliders" :size="14" />任务属性</div><div class="detail-meta-grid"><button class="meta-button"><AppIcon name="calendar" :size="15" />{{ formatDue(selectedTodo.dueDate) || '设置日期' }}</button><button class="meta-button"><span class="priority-dot" :class="selectedTodo.priority" />{{ priorityLabel(selectedTodo.priority) || '设置优先级' }}</button><button class="meta-button"><AppIcon name="tag" :size="15" />{{ selectedTodo.tags.length ? selectedTodo.tags.join('、') : '添加标签' }}</button><button class="meta-button"><AppIcon name="arrow" :size="15" />{{ selectedTodo.recurring || '不重复' }}</button></div></div><div class="detail-section"><div class="detail-section-title"><AppIcon name="check" :size="14" />子任务 <span style="font-weight:400;color:var(--text-faint)">{{ selectedTodo.subtasks.filter(s => s.completed).length }}/{{ selectedTodo.subtasks.length }}</span></div><div class="subtask-list"><button v-for="subtask in selectedTodo.subtasks" :key="subtask.id" class="subtask-row" :class="{ done: subtask.completed }" @click="toggleSubtask(selectedTodo.id, subtask.id)"><span class="subtask-check" :class="{ done: subtask.completed }"><AppIcon v-if="subtask.completed" name="check" :size="10" :stroke-width="3" /></span>{{ subtask.title }}</button></div><form class="subtask-form" @submit.prevent="addDetailSubtask"><AppIcon name="plus" :size="14" style="color:var(--text-faint)" /><input v-model="subtaskTitle" placeholder="添加子任务..." aria-label="添加子任务" /></form></div><div class="detail-section"><div class="detail-section-title"><AppIcon name="share" :size="14" />协作</div><button class="meta-button" style="width:100%" @click="openShare('todo')"><AppIcon name="link" :size="15" />为这条任务创建分享链接<AppIcon name="chevronRight" :size="14" style="margin-left:auto" /></button></div></div><div class="detail-footer"><button class="btn btn-danger" @click="removeSelectedTodo"><AppIcon name="trash" :size="15" />删除</button><button class="btn btn-primary" @click="closeDetail">完成</button></div></aside></div>

    <Transition name="toast"><div v-if="toast" class="toast-message"><AppIcon name="check" :size="15" />{{ toast }}</div></Transition>
  </div>
</template>

<style scoped>
.toast-message { position: fixed; z-index: 100; left: 50%; bottom: 28px; transform: translateX(-50%); display:flex; align-items:center; gap:7px; background:var(--text); color:var(--surface); padding:10px 15px; border-radius:10px; font-size:12px; box-shadow:0 9px 25px rgba(0,0,0,.16); }
.toast-enter-active,.toast-leave-active { transition: opacity .2s, transform .2s; }
.toast-enter-from,.toast-leave-to { opacity:0; transform:translate(-50%, 8px); }
</style>
