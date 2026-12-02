import { describe, expect, it } from 'vitest'
import { keywordFilter, resolveRange, resolveSort, resolveStatuses } from './tasks.query.js'

describe('resolveStatuses', () => {
  it('uses the tab statuses when nothing is requested', () => {
    expect(resolveStatuses('active', [])).toEqual(['open', 'in_progress'])
    expect(resolveStatuses('done', [])).toEqual(['done'])
  })

  it('narrows to the requested statuses', () => {
    expect(resolveStatuses('overdue', ['in_progress'])).toEqual(['in_progress'])
  })

  it('never widens a tab beyond its own statuses', () => {
    expect(resolveStatuses('active', ['done'])).toEqual(['open', 'in_progress'])
    expect(resolveStatuses('active', ['done', 'open'])).toEqual(['open'])
  })
})

describe('resolveSort', () => {
  it('falls back to the tab default', () => {
    expect(resolveSort('active', undefined)).toEqual({ field: 'created_at', ascending: false })
    expect(resolveSort('overdue', undefined)).toEqual({ field: 'due_at', ascending: true })
    expect(resolveSort('done', undefined)).toEqual({ field: 'completed_at', ascending: false })
  })

  it('parses field and direction', () => {
    expect(resolveSort('active', 'due_at-asc')).toEqual({ field: 'due_at', ascending: true })
    expect(resolveSort('active', 'priority-desc')).toEqual({ field: 'priority', ascending: false })
  })
})

describe('resolveRange', () => {
  it('returns an inclusive zero-based range', () => {
    expect(resolveRange(1, 20)).toEqual([0, 19])
    expect(resolveRange(3, 10)).toEqual([20, 29])
  })
})

describe('keywordFilter', () => {
  it('matches title or description', () => {
    expect(keywordFilter('report')).toBe('title.ilike."%report%",description.ilike."%report%"')
  })

  it('keeps PostgREST syntax characters inside the quoted value', () => {
    expect(keywordFilter('a,b(c)')).toBe('title.ilike."%a,b(c)%",description.ilike."%a,b(c)%"')
  })

  it('escapes quotes, backslashes and LIKE wildcards', () => {
    expect(keywordFilter('50%')).toContain('"%50\\\\%%"')
    expect(keywordFilter('a_b')).toContain('"%a\\\\_b%"')
    expect(keywordFilter('say "hi"')).toContain('"%say \\"hi\\"%"')
  })
})
