import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import dayjs from 'dayjs'
import { Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { TaskPayload } from '@/api/tasks'
import { displayName } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import type { Profile, Task } from '@/types'
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '../constants'

const DEFAULT_TIME = '18:00'

const baseSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(255, 'Use at most 255 characters'),
  description: z.string().trim().max(5000, 'Use at most 5000 characters'),
  dueDate: z.string().min(1, 'Choose a due date'),
  dueTime: z.string(),
  assigneeId: z.string().min(1, 'Choose an assignee'),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['open', 'in_progress', 'done'])
})

// A new task cannot start out overdue; an existing overdue task must stay editable.
const createSchema = baseSchema.refine(
  (values) => !values.dueDate || !dayjs(`${values.dueDate}T${values.dueTime || DEFAULT_TIME}`).isBefore(dayjs()),
  { path: ['dueDate'], message: 'The deadline must be in the future' }
)

type FormValues = z.infer<typeof baseSchema>

interface Props {
  /** The task being edited, or null to create one. */
  task: Task | null
  users: Profile[]
  currentUserId: string
  saving: boolean
  deleting: boolean
  onSubmit: (payload: TaskPayload) => void
  onDelete: (task: Task) => void
  onClose: () => void
}

export function TaskModal(props: Props) {
  return (
    <Modal open title={props.task ? 'Edit task' : 'New task'} onClose={props.onClose}>
      <TaskForm {...props} />
    </Modal>
  )
}

function TaskForm({ task, users, currentUserId, saving, deleting, onSubmit, onDelete, onClose }: Props) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const due = task ? dayjs(task.due_at) : null

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(task ? baseSchema : createSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      dueDate: due?.format('YYYY-MM-DD') ?? '',
      dueTime: due?.format('HH:mm') ?? DEFAULT_TIME,
      assigneeId: task?.assignee.id ?? currentUserId,
      priority: task?.priority ?? 'medium',
      status: task?.status ?? 'open'
    }
  })

  const submit = handleSubmit((values) =>
    onSubmit({
      title: values.title,
      description: values.description || null,
      priority: values.priority,
      status: values.status,
      // The form works in local time; the API stores UTC.
      due_at: dayjs(`${values.dueDate}T${values.dueTime || DEFAULT_TIME}`).toISOString(),
      assignee_id: values.assigneeId
    })
  )

  // Only the person who created a task may delete it (enforced by the database too).
  const canDelete = task !== null && task.reporter.id === currentUserId

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Title" required error={errors.title?.message}>
        {(props) => <Input autoFocus maxLength={255} {...props} {...register('title')} />}
      </Field>

      <Field label="Description" error={errors.description?.message}>
        {(props) => <Textarea rows={3} {...props} {...register('description')} />}
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Due date" required error={errors.dueDate?.message}>
          {(props) => (
            <Input type="date" min={task ? undefined : dayjs().format('YYYY-MM-DD')} {...props} {...register('dueDate')} />
          )}
        </Field>
        <Field label="Time" error={errors.dueTime?.message}>
          {(props) => <Input type="time" {...props} {...register('dueTime')} />}
        </Field>
      </div>

      <Field label="Assignee" required error={errors.assigneeId?.message}>
        {(props) => (
          <Select {...props} {...register('assigneeId')}>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {displayName(user)}
                {user.id === currentUserId ? ' (you)' : ''}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Priority">
          {(props) => (
            <Select {...props} {...register('priority')}>
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {task && (
          <Field label="Status">
            {(props) => (
              <Select {...props} {...register('status')}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <div>
          {canDelete &&
            (confirmingDelete ? (
              <div className="flex items-center gap-2">
                <Button variant="danger" size="sm" loading={deleting} onClick={() => onDelete(task)}>
                  Delete for good
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmingDelete(false)}>
                  Keep
                </Button>
              </div>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => setConfirmingDelete(true)} className="text-red-600 dark:text-red-400">
                <Trash2 className="size-4" aria-hidden />
                Delete
              </Button>
            ))}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {task ? 'Save changes' : 'Create task'}
          </Button>
        </div>
      </div>
    </form>
  )
}
