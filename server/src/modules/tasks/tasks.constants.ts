export const TASK_STATUSES = ['open', 'in_progress', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export const TASK_TABS = ['active', 'overdue', 'done'] as const
export type TaskTab = (typeof TASK_TABS)[number]

export const SORT_FIELDS = ['title', 'status', 'priority', 'due_at', 'created_at', 'completed_at'] as const
export type SortField = (typeof SORT_FIELDS)[number]

export interface Sort {
  field: SortField
  ascending: boolean
}

/** Statuses a tab may contain. A status filter can narrow this, never widen it. */
export const TAB_STATUSES: Record<TaskTab, readonly TaskStatus[]> = {
  active: ['open', 'in_progress'],
  overdue: ['open', 'in_progress'],
  done: ['done']
}

export const TAB_DEFAULT_SORT: Record<TaskTab, Sort> = {
  active: { field: 'created_at', ascending: false },
  overdue: { field: 'due_at', ascending: true },
  done: { field: 'completed_at', ascending: false }
}
