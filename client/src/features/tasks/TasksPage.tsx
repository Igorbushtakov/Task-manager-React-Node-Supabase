import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import type { TaskPayload } from '@/api/tasks'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/features/auth/AuthProvider'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/cn'
import type { Task, TaskStatus } from '@/types'
import { Pagination } from './components/Pagination'
import { TaskModal } from './components/TaskModal'
import { TaskToolbar } from './components/TaskToolbar'
import { TasksTable } from './components/TasksTable'
import { STATUSES, STATUS_LABELS, TABS } from './constants'
import {
  useBulkChangeStatus,
  useChangeStatus,
  useCreateTask,
  useDeleteTask,
  useTaskCounts,
  useTaskList,
  useUpdateTask,
  useUsers
} from './queries'
import { useTasksTable } from './useTasksTable'

type ModalState = { mode: 'create' } | { mode: 'edit'; task: Task } | null

export function TasksPage() {
  const { user } = useAuth()
  const table = useTasksTable()
  const { params, setPage } = table

  const list = useTaskList(params)
  const counts = useTaskCounts()
  const users = useUsers()

  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()
  const changeStatus = useChangeStatus()
  const bulkChangeStatus = useBulkChangeStatus()

  const [modal, setModal] = useState<ModalState>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const tasks = list.data?.data ?? []
  const meta = list.data?.meta

  // A selection only makes sense for the rows it was made on.
  useEffect(() => setSelected(new Set()), [params])

  // After deleting or moving the last rows of a page, step back to the new last page.
  useEffect(() => {
    if (meta && params.page > meta.last_page) setPage(meta.last_page)
  }, [meta, params.page, setPage])

  const toggleSelect = (id: string) =>
    setSelected((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const toggleSelectAll = () =>
    setSelected((current) => (tasks.every((task) => current.has(task.id)) ? new Set() : new Set(tasks.map((task) => task.id))))

  const closeModal = () => setModal(null)

  const submitTask = (payload: TaskPayload) => {
    if (modal?.mode === 'edit') {
      updateTask.mutate({ id: modal.task.id, payload }, { onSuccess: closeModal })
    } else {
      // A new task always starts open, whatever the hidden status field holds.
      createTask.mutate({ ...payload, status: 'open' }, { onSuccess: closeModal })
    }
  }

  const applyBulkStatus = (status: TaskStatus) =>
    bulkChangeStatus.mutate({ ids: [...selected], status }, { onSuccess: () => setSelected(new Set()) })

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Tasks</h1>
          <p className="mt-1 text-sm text-zinc-500">Tasks you created or that are assigned to you.</p>
        </div>
        <Button onClick={() => setModal({ mode: 'create' })}>
          <Plus className="size-4" aria-hidden />
          New task
        </Button>
      </header>

      <div role="tablist" aria-label="Task views" className="flex gap-1 border-b border-zinc-200 dark:border-zinc-800">
        {TABS.map((tab) => {
          const active = tab.id === params.tab
          const count = counts.data?.[tab.id]
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => table.setTab(tab.id)}
              className={cn(
                '-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
              )}
            >
              {tab.label}
              {count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-xs leading-none font-semibold',
                    tab.id === 'overdue' && count > 0
                      ? 'bg-red-600 text-white'
                      : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <TaskToolbar
        tab={params.tab}
        filters={params.filters}
        keywords={params.keywords}
        users={users.data ?? []}
        canReset={table.isCustomised}
        onFiltersChange={table.setFilters}
        onKeywordsChange={table.setKeywords}
        onReset={table.reset}
      />

      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm dark:border-indigo-500/30 dark:bg-indigo-500/10">
          <span className="mr-2 font-medium">{selected.size} selected</span>
          <span className="text-zinc-600 dark:text-zinc-400">Change status to</span>
          {STATUSES.map((status) => (
            <Button
              key={status}
              variant="secondary"
              size="sm"
              disabled={bulkChangeStatus.isPending}
              onClick={() => applyBulkStatus(status)}
            >
              {STATUS_LABELS[status]}
            </Button>
          ))}
          <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())} className="ml-auto">
            Clear selection
          </Button>
        </div>
      )}

      {list.isError ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
          <p className="font-medium">Could not load tasks</p>
          <p className="mt-1">{errorMessage(list.error)}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => list.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          <TasksTable
            tasks={tasks}
            loading={list.isPending}
            refreshing={list.isFetching && !list.isPending}
            sort={params.sort}
            selected={selected}
            statusPendingId={changeStatus.isPending ? changeStatus.variables.id : null}
            emptyMessage={
              table.isCustomised
                ? 'No tasks match your search and filters.'
                : params.tab === 'active'
                  ? 'No active tasks. Create one to get started.'
                  : params.tab === 'overdue'
                    ? 'Nothing is overdue. Nice work.'
                    : 'No finished tasks yet.'
            }
            onToggleSort={table.toggleSort}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
            onStatusChange={(task, status) => changeStatus.mutate({ id: task.id, status })}
            onEdit={(task) => setModal({ mode: 'edit', task })}
          />
          {meta && (
            <Pagination
              page={meta.page}
              perPage={params.perPage}
              total={meta.total}
              lastPage={meta.last_page}
              onPageChange={table.setPage}
              onPerPageChange={table.setPerPage}
            />
          )}
        </>
      )}

      {modal && user && (
        <TaskModal
          // Remount per task so the form starts from that task's values.
          key={modal.mode === 'edit' ? modal.task.id : 'create'}
          task={modal.mode === 'edit' ? modal.task : null}
          users={users.data ?? []}
          currentUserId={user.id}
          saving={createTask.isPending || updateTask.isPending}
          deleting={deleteTask.isPending}
          onSubmit={submitTask}
          onDelete={(task) => deleteTask.mutate(task.id, { onSuccess: closeModal })}
          onClose={closeModal}
        />
      )}
    </div>
  )
}
