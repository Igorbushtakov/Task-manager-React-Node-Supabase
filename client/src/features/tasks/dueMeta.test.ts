import { describe, expect, it } from 'vitest'
import { getDueMeta } from './dueMeta'

const now = new Date(2026, 11, 2, 12, 0) // 2 Dec 2026, 12:00 local
const at = (day: number, hour = 12) => new Date(2026, 11, day, hour, 0).toISOString()
const open = (due_at: string) => ({ status: 'open' as const, due_at, completed_at: null })

describe('getDueMeta', () => {
  it('marks past deadlines as overdue, counted in calendar days', () => {
    expect(getDueMeta(open(at(1)), now)).toEqual({ label: '1 day ago', tone: 'danger', isOverdue: true })
    expect(getDueMeta(open(at(-1)), now).label).toBe('3 days ago')
  })

  it('marks a deadline that passed earlier today as overdue', () => {
    expect(getDueMeta(open(at(2, 9)), now)).toEqual({ label: 'Overdue since 09:00', tone: 'danger', isOverdue: true })
  })

  it('warns about a deadline later today', () => {
    expect(getDueMeta(open(at(2, 18)), now)).toEqual({ label: 'Today, 18:00', tone: 'warning', isOverdue: false })
  })

  it('highlights the next three days', () => {
    expect(getDueMeta(open(at(3, 1)), now)).toEqual({ label: 'Tomorrow', tone: 'success', isOverdue: false })
    expect(getDueMeta(open(at(5)), now)).toEqual({ label: '3 days left', tone: 'success', isOverdue: false })
  })

  it('is neutral for deadlines further away', () => {
    expect(getDueMeta(open(at(6)), now)).toEqual({ label: '4 days left', tone: 'neutral', isOverdue: false })
  })

  it('shows the completion date for finished tasks, even past the deadline', () => {
    const task = { status: 'done' as const, due_at: at(1), completed_at: at(2, 10) }
    expect(getDueMeta(task, now)).toEqual({ label: 'Completed 2 Dec 2026', tone: 'neutral', isOverdue: false })
  })
})
