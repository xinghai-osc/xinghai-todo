import type { Priority, SmartView, Todo, TodoList } from '~~/shared/types'

const initialLists: TodoList[] = [
  { id: 'inbox', name: '收件箱', description: '随手记录的每一个想法', color: '#6d5dfc', icon: 'inbox', archived: false, ownerId: 'demo' },
  { id: 'work', name: '工作项目', description: '让重要的事情持续推进', color: '#f59e0b', icon: 'briefcase', archived: false, ownerId: 'demo' },
  { id: 'life', name: '生活日常', description: '留一点时间给自己', color: '#17a673', icon: 'house', archived: false, ownerId: 'demo' },
  { id: 'ideas', name: '灵感收集', description: '还没成形的好点子', color: '#e669a2', icon: 'sparkles', archived: false, ownerId: 'demo' },
]

const initialTodos: Todo[] = [
  { id: 't1', listId: 'work', title: '完成产品原型设计', notes: '整理首页和协作流程，明天和团队一起过一遍。', completed: false, priority: 'high', dueDate: '2026-08-30', tags: ['设计', '产品'], subtasks: [{ id: 's1', title: '梳理用户流程', completed: true }, { id: 's2', title: '完善视觉稿', completed: false }, { id: 's3', title: '准备评审材料', completed: false }], recurring: undefined, createdAt: '2026-08-28T09:00:00.000Z', updatedAt: '2026-08-30T09:00:00.000Z' },
  { id: 't2', listId: 'work', title: '回复客户邮件', notes: '回复关于项目排期的邮件，附上最新版本的时间表。', completed: true, priority: 'medium', dueDate: '2026-08-30', tags: ['沟通'], subtasks: [], createdAt: '2026-08-29T09:00:00.000Z', updatedAt: '2026-08-30T08:30:00.000Z' },
  { id: 't3', listId: 'work', title: '整理本周会议记录', notes: '', completed: false, priority: 'low', dueDate: '2026-09-01', tags: ['整理'], subtasks: [], recurring: '每周', createdAt: '2026-08-27T09:00:00.000Z', updatedAt: '2026-08-29T13:00:00.000Z' },
  { id: 't4', listId: 'life', title: '预约周末的瑜伽课', notes: '看看周六上午是否还有空位。', completed: false, priority: 'medium', dueDate: '2026-09-02', tags: ['健康'], subtasks: [], createdAt: '2026-08-30T07:00:00.000Z', updatedAt: '2026-08-30T07:00:00.000Z' },
  { id: 't5', listId: 'inbox', title: '给植物浇水', notes: '', completed: false, priority: 'none', dueDate: '2026-08-30', tags: [], subtasks: [], createdAt: '2026-08-30T06:30:00.000Z', updatedAt: '2026-08-30T06:30:00.000Z' },
  { id: 't6', listId: 'ideas', title: '研究新的阅读方式', notes: '收集一些关于渐进式阅读和知识管理的资料。', completed: false, priority: 'low', tags: ['学习'], subtasks: [], createdAt: '2026-08-26T09:00:00.000Z', updatedAt: '2026-08-26T09:00:00.000Z' },
]

export const useTodoStore = () => {
  const lists = useState<TodoList[]>('todo-lists', () => initialLists)
  const todos = useState<Todo[]>('todo-items', () => initialTodos)
  const selectedListId = useState('selected-list-id', () => 'all')
  const smartView = useState<SmartView>('smart-view', () => 'inbox')
  const search = useState('todo-search', () => '')
  const priorityFilter = useState<Priority | 'all'>('priority-filter', () => 'all')
  const selectedTodoId = useState<string | null>('selected-todo-id', () => null)

  const today = '2026-08-30'

  if (import.meta.client) {
    onMounted(() => {
      try {
        const savedLists = localStorage.getItem('shiguang-lists')
        const savedTodos = localStorage.getItem('shiguang-todos')
        if (savedLists) lists.value = JSON.parse(savedLists) as TodoList[]
        if (savedTodos) todos.value = JSON.parse(savedTodos) as Todo[]
      } catch {
        // Ignore malformed local state and keep the safe demo defaults.
      }
    })
    watch([lists, todos], ([nextLists, nextTodos]) => {
      localStorage.setItem('shiguang-lists', JSON.stringify(nextLists))
      localStorage.setItem('shiguang-todos', JSON.stringify(nextTodos))
    }, { deep: true })
  }

  const selectedTodo = computed(() => todos.value.find(todo => todo.id === selectedTodoId.value) || null)
  const activeTodos = computed(() => todos.value.filter(todo => !todo.completed))
  const completedTodos = computed(() => todos.value.filter(todo => todo.completed))
  const currentList = computed(() => lists.value.find(list => list.id === selectedListId.value))

  const visibleTodos = computed(() => {
    const query = search.value.trim().toLowerCase()
    return todos.value.filter((todo) => {
      const matchesList = selectedListId.value === 'all' || todo.listId === selectedListId.value
      const matchesSmart = smartView.value === 'inbox'
        ? !todo.completed
        : smartView.value === 'today'
          ? todo.dueDate === today
          : smartView.value === 'upcoming'
            ? !!todo.dueDate && todo.dueDate > today && !todo.completed
            : todo.completed
      const matchesSearch = !query || `${todo.title} ${todo.notes} ${todo.tags.join(' ')}`.toLowerCase().includes(query)
      const matchesPriority = priorityFilter.value === 'all' || todo.priority === priorityFilter.value
      return matchesList && matchesSmart && matchesSearch && matchesPriority
    })
  })

  const addTodo = (title: string, listId = selectedListId.value === 'all' ? 'inbox' : selectedListId.value, priority: Priority = 'none') => {
    if (!title.trim()) return null
    const todo: Todo = {
      id: `t-${Date.now()}`,
      listId,
      title: title.trim(),
      notes: '',
      completed: false,
      priority,
      tags: [],
      subtasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    todos.value.unshift(todo)
    selectedTodoId.value = todo.id
    return todo
  }

  const toggleTodo = (id: string) => {
    const todo = todos.value.find(item => item.id === id)
    if (!todo) return
    todo.completed = !todo.completed
    todo.updatedAt = new Date().toISOString()
  }

  const updateTodo = (id: string, patch: Partial<Todo>) => {
    const todo = todos.value.find(item => item.id === id)
    if (!todo) return
    Object.assign(todo, patch, { updatedAt: new Date().toISOString() })
  }

  const deleteTodo = (id: string) => {
    todos.value = todos.value.filter(todo => todo.id !== id)
    if (selectedTodoId.value === id) selectedTodoId.value = null
  }

  const addSubtask = (todoId: string, title: string) => {
    const todo = todos.value.find(item => item.id === todoId)
    if (!todo || !title.trim()) return
    todo.subtasks.push({ id: `s-${Date.now()}`, title: title.trim(), completed: false })
    todo.updatedAt = new Date().toISOString()
  }

  const toggleSubtask = (todoId: string, subtaskId: string) => {
    const todo = todos.value.find(item => item.id === todoId)
    const subtask = todo?.subtasks.find(item => item.id === subtaskId)
    if (subtask) subtask.completed = !subtask.completed
  }

  const createList = (name: string) => {
    if (!name.trim()) return
    const id = `list-${Date.now()}`
    lists.value.push({ id, name: name.trim(), description: '', color: '#6d5dfc', icon: 'folder', archived: false, ownerId: 'demo' })
    selectedListId.value = id
  }

  return { lists, todos, selectedListId, smartView, search, priorityFilter, selectedTodoId, selectedTodo, currentList, visibleTodos, activeTodos, completedTodos, addTodo, toggleTodo, updateTodo, deleteTodo, addSubtask, toggleSubtask, createList }
}
