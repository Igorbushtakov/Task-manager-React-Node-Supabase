import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { type TaskListParams, type TaskPayload, tasksApi } from '@/api/tasks'
import { usersApi } from '@/api/users'
import { errorMessage } from '@/lib/api'
import type { TaskStatus } from '@/types'

export const taskKeys = {
  all: ['tasks'] as const,
  list: (params: TaskListParams) => ['tasks', 'list', params] as const,
  count: ['tasks', 'count'] as const
}

export function useTaskList(params: TaskListParams) {
  return useQuery({
    queryKey: taskKeys.list(params),
    queryFn: () => tasksApi.list(params),
    // Keep the previous page on screen while the next one loads.
    placeholderData: keepPreviousData
  })
}

export function useTaskCounts() {
  return useQuery({ queryKey: taskKeys.count, queryFn: tasksApi.count })
}

export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: usersApi.list, staleTime: 5 * 60_000 })
}

/** Every change can move tasks between tabs, so lists and counters are refetched together. */
function useTaskMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  successMessage: (variables: TVariables) => string
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (_data, variables) => {
      toast.success(successMessage(variables))
      return queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
    onError: (error) => toast.error(errorMessage(error))
  })
}

export const useCreateTask = () => useTaskMutation((payload: TaskPayload) => tasksApi.create(payload), () => 'Task created')

export const useUpdateTask = () =>
  useTaskMutation(
    ({ id, payload }: { id: string; payload: TaskPayload }) => tasksApi.update(id, payload),
    () => 'Task updated'
  )

export const useChangeStatus = () =>
  useTaskMutation(
    ({ id, status }: { id: string; status: TaskStatus }) => tasksApi.changeStatus(id, status),
    () => 'Status updated'
  )

export const useBulkChangeStatus = () =>
  useTaskMutation(
    ({ ids, status }: { ids: string[]; status: TaskStatus }) => tasksApi.bulkChangeStatus(ids, status),
    ({ ids }) => `${ids.length} ${ids.length === 1 ? 'task' : 'tasks'} updated`
  )

export const useDeleteTask = () => useTaskMutation((id: string) => tasksApi.remove(id), () => 'Task deleted')
