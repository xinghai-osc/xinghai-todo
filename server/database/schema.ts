import { boolean, date, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid, varchar, index, uniqueIndex } from 'drizzle-orm/pg-core'

export const priorityEnum = pgEnum('todo_priority', ['high', 'medium', 'low', 'none'])
export const shareTargetEnum = pgEnum('share_target', ['list', 'todo'])
export const sharePermissionEnum = pgEnum('share_permission', ['read', 'edit'])
export const actorTypeEnum = pgEnum('actor_type', ['owner', 'guest'])

export const users = pgTable('user', {
  id: text('id').primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 320 }).notNull(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex('user_email_idx').on(table.email)])

export const sessions = pgTable('session', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  ipAddress: varchar('ip_address', { length: 64 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex('session_token_idx').on(table.token), index('session_user_idx').on(table.userId)])

export const accounts = pgTable('account', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  password: text('password'),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const verifications = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const userSettings = pgTable('user_settings', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  theme: varchar('theme', { length: 20 }).default('clear').notNull(),
  colorMode: varchar('color_mode', { length: 20 }).default('light').notNull(),
  timezone: varchar('timezone', { length: 64 }).default('Asia/Shanghai').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const todoLists = pgTable('todo_list', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerId: text('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description').default('').notNull(),
  color: varchar('color', { length: 20 }).default('#6d5dfc').notNull(),
  icon: varchar('icon', { length: 40 }).default('folder').notNull(),
  position: integer('position').default(0).notNull(),
  archivedAt: timestamp('archived_at', { withTimezone: true }),
  version: integer('version').default(1).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index('todo_list_owner_idx').on(table.ownerId)])

export const todos = pgTable('todo', {
  id: uuid('id').defaultRandom().primaryKey(),
  listId: uuid('list_id').notNull().references(() => todoLists.id, { onDelete: 'cascade' }),
  parentId: uuid('parent_id'),
  title: varchar('title', { length: 240 }).notNull(),
  notes: text('notes').default('').notNull(),
  completed: boolean('completed').default(false).notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  priority: priorityEnum('priority').default('none').notNull(),
  dueDate: date('due_date'),
  timezone: varchar('timezone', { length: 64 }).default('Asia/Shanghai'),
  position: integer('position').default(0).notNull(),
  recurrenceRule: text('recurrence_rule'),
  recurrenceSeriesId: uuid('recurrence_series_id'),
  nextOccurrenceAt: timestamp('next_occurrence_at', { withTimezone: true }),
  archivedAt: timestamp('archived_at', { withTimezone: true }),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  version: integer('version').default(1).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index('todo_list_position_idx').on(table.listId, table.position), index('todo_due_date_idx').on(table.dueDate), index('todo_parent_idx').on(table.parentId)])

export const tags = pgTable('tag', {
  id: uuid('id').defaultRandom().primaryKey(),
  listId: uuid('list_id').notNull().references(() => todoLists.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 40 }).notNull(),
  color: varchar('color', { length: 20 }).default('#6d5dfc').notNull(),
}, (table) => [uniqueIndex('tag_list_name_idx').on(table.listId, table.name)])

export const todoTags = pgTable('todo_tag', {
  todoId: uuid('todo_id').notNull().references(() => todos.id, { onDelete: 'cascade' }),
  tagId: uuid('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, (table) => [uniqueIndex('todo_tag_unique_idx').on(table.todoId, table.tagId)])

export const shareLinks = pgTable('share_link', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerId: text('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  targetType: shareTargetEnum('target_type').notNull(),
  listId: uuid('list_id').references(() => todoLists.id, { onDelete: 'cascade' }),
  todoId: uuid('todo_id').references(() => todos.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 80 }).notNull(),
  permission: sharePermissionEnum('permission').default('read').notNull(),
  tokenDigest: varchar('token_digest', { length: 128 }).notNull(),
  passwordDigest: text('password_digest'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  lastAccessedAt: timestamp('last_accessed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex('share_token_digest_idx').on(table.tokenDigest), index('share_owner_idx').on(table.ownerId)])

export const shareSessions = pgTable('share_session', {
  id: uuid('id').defaultRandom().primaryKey(),
  shareLinkId: uuid('share_link_id').notNull().references(() => shareLinks.id, { onDelete: 'cascade' }),
  tokenDigest: varchar('token_digest', { length: 128 }).notNull(),
  nickname: varchar('nickname', { length: 60 }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex('share_session_token_idx').on(table.tokenDigest)])

export const activityLogs = pgTable('activity_log', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerId: text('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  listId: uuid('list_id').references(() => todoLists.id, { onDelete: 'cascade' }),
  todoId: uuid('todo_id').references(() => todos.id, { onDelete: 'cascade' }),
  actorType: actorTypeEnum('actor_type').notNull(),
  actorName: varchar('actor_name', { length: 60 }),
  action: varchar('action', { length: 40 }).notNull(),
  changes: jsonb('changes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index('activity_list_created_idx').on(table.listId, table.createdAt), index('activity_todo_created_idx').on(table.todoId, table.createdAt)])
