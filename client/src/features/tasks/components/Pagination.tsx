import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { controlClass } from '@/components/ui/Field'
import { cn } from '@/lib/cn'
import { PER_PAGE_OPTIONS } from '../constants'

interface Props {
  page: number
  perPage: number
  total: number
  lastPage: number
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
}

export function Pagination({ page, perPage, total, lastPage, onPageChange, onPerPageChange }: Props) {
  const from = total === 0 ? 0 : (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-600 dark:text-zinc-400">
      <label className="flex items-center gap-2 whitespace-nowrap">
        Rows per page
        <select
          value={perPage}
          onChange={(event) => onPerPageChange(Number(event.target.value))}
          className={cn(controlClass, 'h-8 w-auto py-0')}
        >
          {PER_PAGE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-center gap-3">
        <span aria-live="polite">
          {from}–{to} of {total}
        </span>
        <div className="flex gap-1">
          <Button variant="secondary" size="sm" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="secondary" size="sm" aria-label="Next page" disabled={page >= lastPage} onClick={() => onPageChange(page + 1)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
