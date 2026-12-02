import { describe, expect, it } from 'vitest'
import { toListQuery } from '@/api/tasks'
import { EMPTY_FILTERS, hasActiveFilters, nextSort } from './useTasksTable'

describe('nextSort', () => {
  it('cycles ascending, descending, then back to the default', () => {
    expect(nextSort(null, 'due_at')).toBe('due_at-asc')
    expect(nextSort('due_at-asc', 'due_at')).toBe('due_at-desc')
    expect(nextSort('due_at-desc', 'due_at')).toBeNull()
  })

  it('starts ascending when switching to another column', () => {
    expect(nextSort('due_at-desc', 'priority')).toBe('priority-asc')
  })
})

describe('hasActiveFilters', () => {
  it('is false for empty filters and true once anything is set', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false)
    expect(hasActiveFilters({ ...EMPTY_FILTERS, priorities: ['high'] })).toBe(true)
    expect(hasActiveFilters({ ...EMPTY_FILTERS, dueTo: '2026-12-31' })).toBe(true)
  })
})

describe('toListQuery', () => {
  const base = { tab: 'active' as const, page: 2, perPage: 20, sort: null, keywords: [], filters: EMPTY_FILTERS }

  it('leaves out empty values', () => {
    expect(toListQuery(base)).toEqual({ tab: 'active', page: 2, per_page: 20 })
  })

  it('joins lists with commas and expands the date range to whole days', () => {
    const query = toListQuery({
      ...base,
      sort: 'priority-desc',
      keywords: ['report', 'q4'],
      filters: { ...EMPTY_FILTERS, statuses: ['open'], priorities: ['high', 'low'], dueFrom: '2026-12-01', dueTo: '2026-12-01' }
    })

    expect(query).toMatchObject({ sort: 'priority-desc', keywords: 'report,q4', statuses: 'open', priorities: 'high,low' })
    expect(query.due_from).toBe(new Date(2026, 11, 1, 0, 0, 0, 0).toISOString())
    expect(query.due_to).toBe(new Date(2026, 11, 1, 23, 59, 59, 999).toISOString())
  })
})
