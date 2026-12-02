import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-6xl font-semibold text-indigo-600">404</p>
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-sm text-zinc-500">The page you are looking for does not exist or was moved.</p>
      <Link to="/tasks" className="mt-2 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
        Go to tasks
      </Link>
    </div>
  )
}
