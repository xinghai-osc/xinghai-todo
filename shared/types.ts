export type ThemeName = 'clear' | 'mono' | 'vivid'
export type ColorMode = 'light' | 'dark' | 'system'
export type Priority = 'high' | 'medium' | 'low' | 'none'
export type SmartView = 'inbox' | 'today' | 'upcoming' | 'completed'

export interface Subtask {
  id: string
  title: string
  completed: boolean
}

export interface Todo {
  id: string
  listId: string
  title: string
  notes: string
  completed: boolean
  priority: Priority
  dueDate?: string
  tags: string[]
  subtasks: Subtask[]
  recurring?: string
  createdAt: string
  updatedAt: string
}

export interface TodoList {
  id: string
  name: string
  description: string
  color: string
  icon: string
  archived: boolean
  ownerId: string
}

export interface ShareLink {
  id: string
  targetType: 'list' | 'todo'
  targetId: string
  name: string
  permission: 'read' | 'edit'
  hasPassword: boolean
  expiresAt?: string
  revokedAt?: string
  token?: string
  lastAccessedAt?: string
}
