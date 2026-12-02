import { type FormEvent, useState } from 'react'
import { RotateCcw, Search, X } from 'lucide-react'
import type { TaskFilters } from '@/api/tasks'
import { displayName } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { controlClass } from '@/components/ui/Field'
import { MultiSelect } from '@/components/ui/MultiSelect'
import { cn } from '@/lib/cn'
import type { Profile, TaskTab } from '@/types'
import { PRIORITIES, PRIORITY_LABELS, STATUS_LABELS, TAB_STATUSES } from '../constants'

interface Props {
  tab: TaskTab
  filters: TaskFilters
  keywords: string[]
  users: Profile[]
  canReset: boolean
  onFiltersChange: (patch: Partial<TaskFilters>) => void
  onKeywordsChange: (keywords: string[]) => void
  onReset: () => void
}

export function TaskToolbar({ tab, filters, keywords, users, canReset, onFiltersChange, onKeywordsChange, onReset }: Props) {
  const [draft, setDraft] = useState('')
  const statusOptions = TAB_STATUSES[tab].map((status) => ({ value: status, label: STATUS_LABELS[status] }))

  const addKeyword = (event: FormEvent) => {
    event.preventDefault()
    // Commas separate keywords in the query string, so they cannot be part of one.
    const keyword = draft.replaceAll(',', ' ').trim()
    if (keyword && !keywords.includes(keyword) && keywords.length < 10) onKeywordsChange([...keywords, keyword])
    setDraft('')
  }

  const dateClass = cn(controlClass, 'h-9 w-auto')

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <form onSubmit={addKeyword} role="search" className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-zinc-400" aria-hidden />
          <input
            type="search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search, then press Enter"
            aria-label="Search tasks by keyword"
            maxLength={100}
            className={cn(controlClass, 'h-9 pl-9')}
          />
        </form>

        {/* A tab with a single status has nothing to filter by. */}
        {statusOptions.length > 1 && (
          <MultiSelect
            label="Status"
            options={statusOptions}
            value={filters.statuses}
            onChange={(statuses) => onFiltersChange({ statuses })}
          />
        )}
        <MultiSelect
          label="Priority"
          options={PRIORITIES.map((priority) => ({ value: priority, label: PRIORITY_LABELS[priority] }))}
          value={filters.priorities}
          onChange={(priorities) => onFiltersChange({ priorities })}
        />
        <MultiSelect
          label="Assignee"
          options={users.map((user) => ({ value: user.id, label: displayName(user) }))}
          value={filters.assignees}
          onChange={(assignees) => onFiltersChange({ assignees })}
        />

        <div className="flex items-center gap-1.5 text-sm text-zinc-500">
          <span>Due</span>
          <input
            type="date"
            aria-label="Due from"
            value={filters.dueFrom}
            max={filters.dueTo || undefined}
            onChange={(event) => onFiltersChange({ dueFrom: event.target.value })}
            className={dateClass}
          />
          <span aria-hidden>–</span>
          <input
            type="date"
            aria-label="Due to"
            value={filters.dueTo}
            min={filters.dueFrom || undefined}
            onChange={(event) => onFiltersChange({ dueTo: event.target.value })}
            className={dateClass}
          />
        </div>

        {canReset && (
          <Button variant="ghost" size="sm" onClick={onReset} className="h-9">
            <RotateCcw className="size-3.5" aria-hidden />
            Clear filters and sorting
          </Button>
        )}
      </div>

      {keywords.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Search keywords">
          {keywords.map((keyword) => (
            <li
              key={keyword}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-200 py-0.5 pr-1 pl-2.5 text-xs font-medium dark:bg-zinc-800"
            >
              {keyword}
              <button
                type="button"
                aria-label={`Remove keyword ${keyword}`}
                onClick={() => onKeywordsChange(keywords.filter((item) => item !== keyword))}
                className="rounded-full p-0.5 hover:bg-zinc-300 dark:hover:bg-zinc-700"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
