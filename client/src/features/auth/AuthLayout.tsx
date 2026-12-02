import type { ReactNode } from 'react'
import { CheckCircle2, CircleAlert } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { Logo } from '@/components/layout/Logo'
import { isSupabaseConfigured } from '@/lib/supabase'

const highlights = [
  'Active, overdue and done views with live counters',
  'Filters, search and sorting that remember your choices',
  'Assign tasks to teammates and track deadlines'
]

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Logo className="mb-10" />
          {!isSupabaseConfigured && (
            <Notice tone="error">
              Supabase is not configured. Copy <code>client/.env.example</code> to <code>client/.env</code>, fill in
              your project URL and key, then restart the dev server.
            </Notice>
          )}
          <Outlet />
        </div>
      </main>

      <aside className="hidden flex-col justify-center bg-linear-to-br from-indigo-600 to-violet-700 p-16 text-white lg:flex">
        <h2 className="max-w-md text-4xl leading-tight font-semibold">Keep every task in view, from open to done.</h2>
        <ul className="mt-8 space-y-4 text-indigo-100">
          {highlights.map((text) => (
            <li key={text} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-indigo-200" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{subtitle}</p>
    </div>
  )
}

export function Notice({ tone, children }: { tone: 'error' | 'success'; children: ReactNode }) {
  const Icon = tone === 'error' ? CircleAlert : CheckCircle2
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={
        tone === 'error'
          ? 'mb-6 flex gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200'
          : 'mb-6 flex gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
      }
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

export const authLinkClass = 'font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400'
