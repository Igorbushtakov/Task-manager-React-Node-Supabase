import dayjs from 'dayjs'
import type { Task } from '@/types'

export type DueTone = 'danger' | 'warning' | 'success' | 'neutral'

export interface DueMeta {
  label: string
  tone: DueTone
  isOverdue: boolean
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

/**
 * How to present a deadline: overdue and due-today stand out, the next three
 * days are highlighted, anything further away is neutral. Finished tasks show
 * when they were completed instead.
 */
export function getDueMeta(task: Pick<Task, 'status' | 'due_at' | 'completed_at'>, now: Date = new Date()): DueMeta {
  if (task.status === 'done') {
    const completed = dayjs(task.completed_at ?? task.due_at)
    return { label: `Completed ${completed.format('D MMM YYYY')}`, tone: 'neutral', isOverdue: false }
  }

  const due = dayjs(task.due_at)
  const today = dayjs(now)
  // Calendar days, so "tomorrow 09:00" seen at 23:00 is still one day away.
  const days = due.startOf('day').diff(today.startOf('day'), 'day')

  if (due.isBefore(today)) {
    return {
      label: days === 0 ? `Overdue since ${due.format('HH:mm')}` : `${plural(-days, 'day')} ago`,
      tone: 'danger',
      isOverdue: true
    }
  }

  if (days === 0) return { label: `Today, ${due.format('HH:mm')}`, tone: 'warning', isOverdue: false }
  if (days === 1) return { label: 'Tomorrow', tone: 'success', isOverdue: false }
  return { label: `${plural(days, 'day')} left`, tone: days <= 3 ? 'success' : 'neutral', isOverdue: false }
}
