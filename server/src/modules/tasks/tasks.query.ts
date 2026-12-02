import {
  TAB_DEFAULT_SORT,
  TAB_STATUSES,
  type Sort,
  type SortField,
  type TaskStatus,
  type TaskTab
} from './tasks.constants.js'

/** Statuses to query: the user's filter narrowed to the tab, or the tab's own set. */
export function resolveStatuses(tab: TaskTab, requested: readonly TaskStatus[]): TaskStatus[] {
  const allowed = TAB_STATUSES[tab]
  const narrowed = requested.filter((status) => allowed.includes(status))
  return narrowed.length > 0 ? narrowed : [...allowed]
}

/** "due_at-asc" -> { field, ascending }. Falls back to the tab's default order. */
export function resolveSort(tab: TaskTab, sort: string | undefined): Sort {
  if (!sort) return TAB_DEFAULT_SORT[tab]
  const separator = sort.lastIndexOf('-')
  return {
    field: sort.slice(0, separator) as SortField,
    ascending: sort.slice(separator + 1) === 'asc'
  }
}

/** Zero-based inclusive row range for PostgREST. */
export function resolveRange(page: number, perPage: number): [number, number] {
  const from = (page - 1) * perPage
  return [from, from + perPage - 1]
}

/**
 * Builds a PostgREST `or` filter matching a keyword in the title or description.
 * The keyword is user input, so it is escaped twice: once so that LIKE treats
 * % and _ literally, then once so that it can sit inside a double-quoted
 * PostgREST value (where commas and parentheses lose their meaning).
 */
export function keywordFilter(keyword: string): string {
  const likeEscaped = keyword.replace(/[\\%_]/g, (char) => `\\${char}`)
  const quoted = `%${likeEscaped}%`.replace(/[\\"]/g, (char) => `\\${char}`)
  return `title.ilike."${quoted}",description.ilike."${quoted}"`
}
