import { ListTodo, LogOut, Moon, Sun, UserRound } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { usersApi } from '@/api/users'
import { Avatar, displayName } from '@/components/ui/Avatar'
import { useAuth } from '@/features/auth/AuthProvider'
import { useTaskCounts } from '@/features/tasks/queries'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/cn'
import { Logo } from './Logo'

export const useMe = () => useQuery({ queryKey: ['me'], queryFn: usersApi.me, staleTime: 5 * 60_000 })

const navItem = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300'
      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
  )

const footerButton =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'

export function AppLayout() {
  const { user, signOut } = useAuth()
  const { theme, toggle } = useTheme()
  const me = useMe()
  const counts = useTaskCounts()

  const profile = me.data ?? { id: user?.id ?? '', email: user?.email ?? '', full_name: '' }
  const unfinished = counts.data?.unfinished ?? 0

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-1 border-b border-zinc-200 bg-white p-3 md:sticky md:top-0 md:h-dvh md:w-60 md:border-r md:border-b-0 dark:border-zinc-800 dark:bg-zinc-900">
        <Logo className="px-3 py-3" />

        <nav aria-label="Main" className="flex gap-1 md:mt-3 md:flex-col">
          <NavLink to="/tasks" className={navItem}>
            <ListTodo className="size-4.5" aria-hidden />
            Tasks
            {unfinished > 0 && (
              <span
                className="ml-auto rounded-full bg-indigo-600 px-1.5 py-0.5 text-xs leading-none font-semibold text-white"
                aria-label={`${unfinished} unfinished`}
              >
                {unfinished}
              </span>
            )}
          </NavLink>
          <NavLink to="/profile" className={navItem}>
            <UserRound className="size-4.5" aria-hidden />
            Profile
          </NavLink>
        </nav>

        <div className="mt-auto hidden border-t border-zinc-200 pt-3 md:block dark:border-zinc-800">
          <div className="mb-2 flex items-center gap-3 px-3 py-2">
            <Avatar profile={profile} className="size-9 text-sm" />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{displayName(profile)}</div>
              <div className="truncate text-xs text-zinc-500">{profile.email}</div>
            </div>
          </div>
          <button type="button" onClick={toggle} className={footerButton}>
            {theme === 'dark' ? <Sun className="size-4.5" aria-hidden /> : <Moon className="size-4.5" aria-hidden />}
            {theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </button>
          <button type="button" onClick={signOut} className={footerButton}>
            <LogOut className="size-4.5" aria-hidden />
            Sign out
          </button>
        </div>

        {/* On small screens the footer actions sit in the top bar as icons. */}
        <div className="absolute top-3 right-3 flex gap-1 md:hidden">
          <button type="button" onClick={toggle} aria-label="Toggle theme" className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
            {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <button type="button" onClick={signOut} aria-label="Sign out" className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
            <LogOut className="size-5" />
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
