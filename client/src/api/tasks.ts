import { http } from '@/lib/api'
import type { Paginated, Task, TaskCounts, TaskPriority, TaskStatus, TaskTab } from '@/types'

export interface TaskFilters {
  statuses: TaskStatus[]
  priorities: TaskPriority[]
  assignees: string[]
  dueFrom: string
  dueTo: string
}

export interface TaskListParams {
  tab: TaskTab
  page: number
  perPage: number
  sort: string | null
  keywords: string[]
  filters: TaskFilters
}

export interface TaskPayload {
  title: string
  description: string | null
  priority: TaskPriority
  status?: TaskStatus
  due_at: string
  assignee_id: string
}

const startOfDay = (date: string) => new Date(`${date}T00:00:00`).toISOString()
const endOfDay = (date: string) => new Date(`${date}T23:59:59.999`).toISOString()

/** Query string for GET /tasks. Lists are comma separated; empty values are left out. */
export function toListQuery({ tab, page, perPage, sort, keywords, filters }: TaskListParams) {
  const query: Record<string, string | number> = { tab, page, per_page: perPage }

  if (sort) query.sort = sort
  if (keywords.length) query.keywords = keywords.join(',')
  if (filters.statuses.length) query.statuses = filters.statuses.join(',')
  if (filters.priorities.length) query.priorities = filters.priorities.join(',')
  if (filters.assignees.length) query.assignees = filters.assignees.join(',')
  if (filters.dueFrom) query.due_from = startOfDay(filters.dueFrom)
  if (filters.dueTo) query.due_to = endOfDay(filters.dueTo)

  return query
}

export const tasksApi = {
  list: (params: TaskListParams) =>
    http.get<Paginated<Task>>('/tasks', { params: toListQuery(params) }).then((res) => res.data),
  count: () => http.get<{ data: TaskCounts }>('/tasks/count').then((res) => res.data.data),
  create: (payload: TaskPayload) => http.post<{ data: Task }>('/tasks', payload).then((res) => res.data.data),
  update: (id: string, payload: TaskPayload) =>
    http.put<{ data: Task }>(`/tasks/${id}`, payload).then((res) => res.data.data),
  changeStatus: (id: string, status: TaskStatus) =>
    http.patch<{ data: Task }>(`/tasks/${id}/status`, { status }).then((res) => res.data.data),
  bulkChangeStatus: (ids: string[], status: TaskStatus) =>
    http.patch<{ data: { updated: string[] } }>('/tasks/bulk/status', { ids, status }).then((res) => res.data.data),
  remove: (id: string) => http.delete(`/tasks/${id}`)
}
