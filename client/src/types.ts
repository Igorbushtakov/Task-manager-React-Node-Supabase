export interface Profile {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
}

export type TaskStatus = 'open' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskTab = 'active' | 'overdue' | 'done'

export interface Task {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_at: string
  created_at: string
  updated_at: string
  completed_at: string | null
  assignee: Profile
  reporter: Profile
}

export interface TaskCounts {
  active: number
  overdue: number
  done: number
  unfinished: number
}

export interface Paginated<T> {
  data: T[]
  meta: { total: number; page: number; per_page: number; last_page: number }
}
