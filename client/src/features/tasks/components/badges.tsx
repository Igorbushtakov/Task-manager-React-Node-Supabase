import dayjs from 'dayjs'
import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Task, TaskPriority, TaskStatus } from '@/types'
import { PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '../constants'
import { type DueTone, getDueMeta } from '../dueMeta'

const priorityStyles: Record<TaskPriority, string> = {
  high: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  medium: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  low: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
}

const priorityIcons = { high: ArrowUp, medium: Minus, low: ArrowDown }

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const Icon = priorityIcons[priority]
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', priorityStyles[priority])}>
      <Icon className="size-3" aria-hidden />
      {PRIORITY_LABELS[priority]}
    </span>
  )
}

const statusStyles: Record<TaskStatus, string> = {
  open: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
  in_progress:
    'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300',
  done: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
}

interface StatusSelectProps {
  task: Task
  disabled?: boolean
  onChange: (status: TaskStatus) => void
}

/** The status shown as a pill that is also the control to change it. */
export function StatusSelect({ task, disabled, onChange }: StatusSelectProps) {
  return (
    <select
      aria-label={`Status of "${task.title}"`}
      value={task.status}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as TaskStatus)}
      className={cn(
        'h-7 rounded-full border py-0 pr-6 pl-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500/30 focus:outline-none disabled:opacity-60',
        statusStyles[task.status]
      )}
    >
      {STATUSES.map((status) => (
        <option key={status} value={status}>
          {STATUS_LABELS[status]}
        </option>
      ))}
    </select>
  )
}

const dueStyles: Record<DueTone, string> = {
  danger: 'text-red-600 dark:text-red-400',
  warning: 'text-amber-600 dark:text-amber-400',
  success: 'text-emerald-600 dark:text-emerald-400',
  neutral: 'text-zinc-600 dark:text-zinc-400'
}

export function DueCell({ task }: { task: Task }) {
  const meta = getDueMeta(task)
  return (
    <div title={`Created ${dayjs(task.created_at).format('D MMM YYYY, HH:mm')}`}>
      <div className={cn('text-sm font-medium', dueStyles[meta.tone])}>{meta.label}</div>
      <div className="text-xs text-zinc-500">{dayjs(task.due_at).format('D MMM YYYY, HH:mm')}</div>
    </div>
  )
}
