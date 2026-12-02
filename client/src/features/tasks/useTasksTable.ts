import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { TaskFilters, TaskListParams } from '@/api/tasks'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import type { TaskTab } from '@/types'
import { DEFAULT_PER_PAGE, PER_PAGE_OPTIONS, isTaskTab } from './constants'

export const EMPTY_FILTERS: TaskFilters = { statuses: [], priorities: [], assignees: [], dueFrom: '', dueTo: '' }

type PerTab<T> = Partial<Record<TaskTab, T>>

export const hasActiveFilters = (filters: TaskFilters) =>
  filters.statuses.length > 0 ||
  filters.priorities.length > 0 ||
  filters.assignees.length > 0 ||
  Boolean(filters.dueFrom || filters.dueTo)

/** Clicking a column cycles: ascending -> descending -> back to the tab's default order. */
export function nextSort(current: string | null, field: string): string | null {
  if (current === `${field}-asc`) return `${field}-desc`
  if (current === `${field}-desc`) return null
  return `${field}-asc`
}

/**
 * All state behind the tasks table. The tab lives in the URL (?tab=), so it can
 * be linked to; filters, sorting and page size are remembered per browser, and
 * filters and sorting are kept separately for each tab.
 */
export function useTasksTable() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab: TaskTab = isTaskTab(tabParam) ? tabParam : 'active'

  const [filtersByTab, setFiltersByTab] = useLocalStorage<PerTab<TaskFilters>>('tasks-table-filters', {})
  const [sortByTab, setSortByTab] = useLocalStorage<PerTab<string | null>>('tasks-table-sort', {})
  const [storedPerPage, setStoredPerPage] = useLocalStorage('tasks-table-per-page', DEFAULT_PER_PAGE)
  const [keywords, setKeywordList] = useState<string[]>([])
  const [page, setPage] = useState(1)

  const filters = useMemo(() => ({ ...EMPTY_FILTERS, ...filtersByTab[tab] }), [filtersByTab, tab])
  const sort = sortByTab[tab] ?? null
  const perPage = PER_PAGE_OPTIONS.includes(storedPerPage) ? storedPerPage : DEFAULT_PER_PAGE

  const setTab = useCallback(
    (next: TaskTab) => {
      setPage(1)
      setSearchParams(next === 'active' ? {} : { tab: next }, { replace: true })
    },
    [setSearchParams]
  )

  const setFilters = useCallback(
    (patch: Partial<TaskFilters>) => {
      setPage(1)
      setFiltersByTab((current) => ({ ...current, [tab]: { ...EMPTY_FILTERS, ...current[tab], ...patch } }))
    },
    [setFiltersByTab, tab]
  )

  const toggleSort = useCallback(
    (field: string) => {
      setPage(1)
      setSortByTab((current) => ({ ...current, [tab]: nextSort(current[tab] ?? null, field) }))
    },
    [setSortByTab, tab]
  )

  const setKeywords = useCallback((next: string[]) => {
    setPage(1)
    setKeywordList(next)
  }, [])

  const setPerPage = useCallback(
    (next: number) => {
      setPage(1)
      setStoredPerPage(next)
    },
    [setStoredPerPage]
  )

  const reset = useCallback(() => {
    setPage(1)
    setKeywordList([])
    setFiltersByTab((current) => ({ ...current, [tab]: EMPTY_FILTERS }))
    setSortByTab((current) => ({ ...current, [tab]: null }))
  }, [setFiltersByTab, setSortByTab, tab])

  const params: TaskListParams = useMemo(
    () => ({ tab, page, perPage, sort, keywords, filters }),
    [tab, page, perPage, sort, keywords, filters]
  )

  return {
    params,
    isCustomised: hasActiveFilters(filters) || sort !== null || keywords.length > 0,
    setTab,
    setFilters,
    toggleSort,
    setKeywords,
    setPage,
    setPerPage,
    reset
  }
}
