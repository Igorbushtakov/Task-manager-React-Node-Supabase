import { ArrowDown, ArrowUp, ArrowUpDown, ClipboardList, Pencil } from 'lucide-react'
import { Avatar, displayName } from '@/components/ui/Avatar'
import { cn } from '@/lib/cn'
import type { Profile, Task, TaskStatus } from '@/types'
import { getDueMeta } from '../dueMeta'
import { DueCell, PriorityBadge, StatusSelect } from './badges'

interface Props {
  tasks: Task[]
  loading: boolean
  /** True while a refetch is running over data that is already shown. */
  refreshing: boolean
  sort: string | null
  selected: Set<string>
  statusPendingId: string | null
  emptyMessage: string
  onToggleSort: (field: string) => void
  onToggleSelect: (id: string) => void
  onToggleSelectAll: () => void
  onStatusChange: (task: Task, status: TaskStatus) => void
  onEdit: (task: Task) => void
}

const cell = 'px-4 py-3 align-middle'

function SortHeader({ field, label, sort, onToggle }: { field: string; label: string; sort: string | null; onToggle: (field: string) => void }) {
  const direction = sort === `${field}-asc` ? 'ascending' : sort === `${field}-desc` ? 'descending' : 'none'
  const Icon = direction === 'ascending' ? ArrowUp : direction === 'descending' ? ArrowDown : ArrowUpDown

  return (
    <th scope="col" aria-sort={direction} className="px-4 py-2.5 text-left font-medium">
      <button
        type="button"
        onClick={() => onToggle(field)}
        className={cn(
          'inline-flex items-center gap-1 rounded hover:text-zinc-900 dark:hover:text-zinc-100',
          direction !== 'none' && 'text-indigo-600 dark:text-indigo-400'
        )}
      >
        {label}
        <Icon className={cn('size-3.5', direction === 'none' && 'opacity-40')} aria-hidden />
      </button>
    </th>
  )
}

function Person({ profile }: { profile: Profile }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar profile={profile} />
      <span className="max-w-36 truncate text-sm" title={profile.email}>
        {displayName(profile)}
      </span>
    </div>
  )
}

function SkeletonRows({ rows }: { rows: number }) {
  return Array.from({ length: rows }, (_, row) => (
    <tr key={row} className="border-t border-zinc-100 dark:border-zinc-800">
      {Array.from({ length: 8 }, (_, column) => (
        <td key={column} className={cell}>
          <div className="h-4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" style={{ width: column === 1 ? '70%' : '60%' }} />
        </td>
      ))}
    </tr>
  ))
}

export function TasksTable({
  tasks,
  loading,
  refreshing,
  sort,
  selected,
  statusPendingId,
  emptyMessage,
  onToggleSort,
  onToggleSelect,
  onToggleSelectAll,
  onStatusChange,
  onEdit
}: Props) {
  const allSelected = tasks.length > 0 && tasks.every((task) => selected.has(task.id))
  const someSelected = tasks.some((task) => selected.has(task.id))

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <table className={cn('w-full min-w-[60rem] text-sm transition-opacity', refreshing && 'opacity-60')} aria-busy={loading || refreshing}>
        <thead className="bg-zinc-50 text-xs text-zinc-500 dark:bg-zinc-900/60 dark:text-zinc-400">
          <tr>
            <th scope="col" className="w-10 px-4 py-2.5">
              <input
                type="checkbox"
                aria-label="Select all tasks on this page"
                checked={allSelected}
                ref={(element) => {
                  if (element) element.indeterminate = someSelected && !allSelected
                }}
                disabled={tasks.length === 0}
                onChange={onToggleSelectAll}
                className="size-4 accent-indigo-600"
              />
            </th>
            <SortHeader field="title" label="Task" sort={sort} onToggle={onToggleSort} />
            <SortHeader field="status" label="Status" sort={sort} onToggle={onToggleSort} />
            <SortHeader field="due_at" label="Due" sort={sort} onToggle={onToggleSort} />
            <SortHeader field="priority" label="Priority" sort={sort} onToggle={onToggleSort} />
            <th scope="col" className="px-4 py-2.5 text-left font-medium">
              Assignee
            </th>
            <th scope="col" className="px-4 py-2.5 text-left font-medium">
              Reporter
            </th>
            <th scope="col" className="w-12 px-4 py-2.5">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <SkeletonRows rows={6} />
          ) : tasks.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-16 text-center text-zinc-500">
                <ClipboardList className="mx-auto mb-3 size-10 text-zinc-300 dark:text-zinc-700" aria-hidden />
                {emptyMessage}
              </td>
            </tr>
          ) : (
            tasks.map((task) => {
              const isSelected = selected.has(task.id)
              return (
                <tr
                  key={task.id}
                  className={cn(
                    'border-t border-zinc-100 dark:border-zinc-800',
                    getDueMeta(task).isOverdue && 'bg-red-50/60 dark:bg-red-500/5',
                    isSelected && 'bg-indigo-50/70 dark:bg-indigo-500/10'
                  )}
                >
                  <td className={cell}>
                    <input
                      type="checkbox"
                      aria-label={`Select "${task.title}"`}
                      checked={isSelected}
                      onChange={() => onToggleSelect(task.id)}
                      className="size-4 accent-indigo-600"
                    />
                  </td>
                  <td className={cn(cell, 'max-w-80')}>
                    <div className={cn('truncate font-medium', task.status === 'done' && 'text-zinc-500 line-through')} title={task.title}>
                      {task.title}
                    </div>
                    {task.description && (
                      <div className="truncate text-xs text-zinc-500" title={task.description}>
                        {task.description}
                      </div>
                    )}
                  </td>
                  <td className={cell}>
                    <StatusSelect
                      task={task}
                      disabled={statusPendingId === task.id}
                      onChange={(status) => onStatusChange(task, status)}
                    />
                  </td>
                  <td className={cn(cell, 'whitespace-nowrap')}>
                    <DueCell task={task} />
                  </td>
                  <td className={cell}>
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className={cell}>
                    <Person profile={task.assignee} />
                  </td>
                  <td className={cell}>
                    <Person profile={task.reporter} />
                  </td>
                  <td className={cell}>
                    <button
                      type="button"
                      aria-label={`Edit "${task.title}"`}
                      onClick={() => onEdit(task)}
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <Pencil className="size-4" />
                    </button>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
