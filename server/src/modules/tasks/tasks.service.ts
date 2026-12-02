import type { SupabaseClient } from '@supabase/supabase-js'
import type { z } from 'zod'
import { HttpError, fromSupabase } from '../../lib/http-error.js'
import { PROFILE_COLUMNS } from '../users/users.routes.js'
import { TAB_STATUSES, type TaskStatus, type TaskTab } from './tasks.constants.js'
import { keywordFilter, resolveRange, resolveSort, resolveStatuses } from './tasks.query.js'
import type { ListQuery, taskBodySchema } from './tasks.schema.js'

type TaskBody = z.infer<typeof taskBodySchema>

// Two foreign keys point at profiles, so each embed names its constraint.
const TASK_COLUMNS = `
  id, title, description, status, priority, due_at, created_at, updated_at, completed_at,
  assignee:profiles!tasks_assignee_id_fkey(${PROFILE_COLUMNS}),
  reporter:profiles!tasks_reporter_id_fkey(${PROFILE_COLUMNS})
`

export async function listTasks(sb: SupabaseClient, query: ListQuery) {
  const now = new Date().toISOString()
  const sort = resolveSort(query.tab, query.sort)
  const [from, to] = resolveRange(query.page, query.per_page)

  let request = sb
    .from('tasks')
    .select(TASK_COLUMNS, { count: 'exact' })
    .in('status', resolveStatuses(query.tab, query.statuses))

  if (query.tab === 'active') request = request.gte('due_at', now)
  if (query.tab === 'overdue') request = request.lt('due_at', now)

  if (query.due_from) request = request.gte('due_at', query.due_from)
  if (query.due_to) request = request.lte('due_at', query.due_to)
  if (query.priorities.length) request = request.in('priority', query.priorities)
  if (query.assignees.length) request = request.in('assignee_id', query.assignees)
  if (query.reporters.length) request = request.in('reporter_id', query.reporters)

  // Each keyword adds its own OR group; the groups are ANDed together.
  for (const keyword of query.keywords) {
    request = request.or(keywordFilter(keyword))
  }

  const { data, count, error } = await request
    .order(sort.field, { ascending: sort.ascending, nullsFirst: false })
    .order('id', { ascending: true })
    .range(from, to)

  // PGRST103: the requested page is past the last row. Treat it as an empty page.
  if (error && error.code !== 'PGRST103') throw fromSupabase(error)

  const total = count ?? 0
  return {
    data: data ?? [],
    meta: {
      total,
      page: query.page,
      per_page: query.per_page,
      last_page: Math.max(1, Math.ceil(total / query.per_page))
    }
  }
}

async function countTab(sb: SupabaseClient, tab: TaskTab, now: string): Promise<number> {
  let request = sb.from('tasks').select('id', { count: 'exact', head: true }).in('status', TAB_STATUSES[tab])

  if (tab === 'active') request = request.gte('due_at', now)
  if (tab === 'overdue') request = request.lt('due_at', now)

  const { count, error } = await request
  if (error) throw fromSupabase(error)
  return count ?? 0
}

export async function countTasks(sb: SupabaseClient) {
  const now = new Date().toISOString()
  const [active, overdue, done] = await Promise.all([
    countTab(sb, 'active', now),
    countTab(sb, 'overdue', now),
    countTab(sb, 'done', now)
  ])
  return { active, overdue, done, unfinished: active + overdue }
}

export async function createTask(sb: SupabaseClient, userId: string, body: TaskBody) {
  const { data, error } = await sb
    .from('tasks')
    .insert({ ...body, status: body.status ?? 'open', reporter_id: userId })
    .select(TASK_COLUMNS)
    .single()

  if (error) throw fromSupabase(error)
  return data
}

export async function updateTask(sb: SupabaseClient, id: string, body: Partial<TaskBody>) {
  // Row level security hides rows the user may not change, so "no row" means 404.
  const { data, error } = await sb.from('tasks').update(body).eq('id', id).select(TASK_COLUMNS).maybeSingle()

  if (error) throw fromSupabase(error)
  if (!data) throw new HttpError(404, 'Task not found')
  return data
}

export async function bulkUpdateStatus(sb: SupabaseClient, ids: string[], status: TaskStatus) {
  const { data, error } = await sb.from('tasks').update({ status }).in('id', ids).select('id')

  if (error) throw fromSupabase(error)
  return { updated: data.map((row) => row.id as string) }
}

export async function deleteTask(sb: SupabaseClient, id: string) {
  const { data, error } = await sb.from('tasks').delete().eq('id', id).select('id').maybeSingle()

  if (error) throw fromSupabase(error)
  if (!data) throw new HttpError(404, 'Task not found, or only its reporter can delete it')
}
