<script setup lang="ts">
import type { Todo, TodoList } from '~~/shared/types'

defineProps<{ todo: Todo; list?: TodoList }>()
const emit = defineEmits<{ toggle: []; select: []; delete: [] }>()
const formatDue = (date?: string) => date === '2026-08-30' ? '今天' : date === '2026-09-01' ? '9月1日' : date === '2026-09-02' ? '9月2日' : date || ''
</script>

<template>
  <article class="todo-row" @click="emit('select')">
    <button class="todo-check" :class="{ done: todo.completed }" :aria-label="todo.completed ? '标记为未完成' : '标记为完成'" @click.stop="emit('toggle')"><AppIcon v-if="todo.completed" name="check" :size="13" :stroke-width="3" /></button>
    <div class="todo-body"><h3 class="todo-title" :class="{ done: todo.completed }">{{ todo.title }}</h3><div class="todo-meta"><span v-if="todo.dueDate" :class="{ 'due-today': todo.dueDate === '2026-08-30', 'due-soon': todo.dueDate !== '2026-08-30' }"><AppIcon name="calendar" :size="12" />{{ formatDue(todo.dueDate) }}</span><span v-if="todo.subtasks.length"><AppIcon name="check" :size="12" />{{ todo.subtasks.filter(s => s.completed).length }}/{{ todo.subtasks.length }}</span><span v-if="todo.recurring"><AppIcon name="arrow" :size="12" />{{ todo.recurring }}</span><span v-if="todo.priority !== 'none'"><i class="priority-dot" :class="todo.priority" />{{ todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低' }}</span><span v-for="(tag, index) in todo.tags" :key="tag" class="tag" :class="{ green: index % 3 === 1, orange: index % 3 === 2 }">{{ tag }}</span></div></div>
    <div class="todo-actions"><button class="mini-icon" aria-label="分享任务" @click.stop="$emit('select')"><AppIcon name="share" :size="15" /></button><button class="mini-icon" aria-label="更多操作" @click.stop="emit('delete')"><AppIcon name="more" :size="16" /></button></div>
  </article>
</template>
