import { cn } from '@/lib/cn'
import type { Profile } from '@/types'

const palette = [
  'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
]

export function displayName(profile: Pick<Profile, 'full_name' | 'email'>) {
  return profile.full_name || profile.email
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '')).toUpperCase() || '?'
}

export function Avatar({ profile, className }: { profile: Pick<Profile, 'id' | 'full_name' | 'email'>; className?: string }) {
  // Stable colour per user, derived from the id.
  const hash = [...profile.id].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 0)
  const color = palette[hash % palette.length]

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
        color,
        className
      )}
    >
      {initials(displayName(profile))}
    </span>
  )
}
