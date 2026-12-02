import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5 font-semibold', className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
        <Check className="size-5" strokeWidth={3} aria-hidden />
      </span>
      Task Manager
    </div>
  )
}
