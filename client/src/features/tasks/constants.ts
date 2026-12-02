import type { TaskPriority, TaskStatus, TaskTab } from '@/types'

export const STATUS_LABELS: Record<TaskStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  done: 'Done'
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low'
}

export const STATUSES = Object.keys(STATUS_LABELS) as TaskStatus[]
export const PRIORITIES = Object.keys(PRIORITY_LABELS) as TaskPriority[]

export const TABS: { id: TaskTab; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'done', label: 'Done' }
]

export const isTaskTab = (value: string | null): value is TaskTab => TABS.some((tab) => tab.id === value)

/** Statuses that can appear in a tab, and so can be filtered by in it. */
export const TAB_STATUSES: Record<TaskTab, TaskStatus[]> = {
  active: ['open', 'in_progress'],
  overdue: ['open', 'in_progress'],
  done: ['done']
}

export const PER_PAGE_OPTIONS = [10, 20, 30, 50, 100]
export const DEFAULT_PER_PAGE = 20
