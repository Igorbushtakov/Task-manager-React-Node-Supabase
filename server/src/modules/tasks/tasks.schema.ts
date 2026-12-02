import { z } from 'zod'
import { SORT_FIELDS, TASK_PRIORITIES, TASK_STATUSES, TASK_TABS } from './tasks.constants.js'

/** "a,b,c" -> ['a', 'b', 'c']; missing or empty -> [] */
const csv = <T extends z.ZodType>(item: T) =>
  z.preprocess((value) => (typeof value === 'string' && value.length > 0 ? value.split(',') : []), z.array(item))

const sortPattern = new RegExp(`^(${SORT_FIELDS.join('|')})-(asc|desc)$`)

export const listQuerySchema = z.object({
  tab: z.enum(TASK_TABS).default('active'),
  keywords: csv(z.string().trim().min(1).max(100)).pipe(z.array(z.string()).max(10)),
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.string().regex(sortPattern).optional(),
  statuses: csv(z.enum(TASK_STATUSES)),
  priorities: csv(z.enum(TASK_PRIORITIES)),
  assignees: csv(z.uuid()),
  reporters: csv(z.uuid()),
  due_from: z.iso.datetime({ offset: true }).optional(),
  due_to: z.iso.datetime({ offset: true }).optional()
})

export type ListQuery = z.infer<typeof listQuerySchema>

export const taskBodySchema = z.object({
  title: z.string().trim().min(1).max(255),
  description: z
    .string()
    .trim()
    .max(5000)
    .nullish()
    .transform((value) => value || null),
  priority: z.enum(TASK_PRIORITIES).default('medium'),
  status: z.enum(TASK_STATUSES).optional(),
  due_at: z.iso.datetime({ offset: true }),
  assignee_id: z.uuid()
})

export const statusBodySchema = z.object({
  status: z.enum(TASK_STATUSES)
})

export const bulkStatusBodySchema = z.object({
  ids: z.array(z.uuid()).min(1).max(100),
  status: z.enum(TASK_STATUSES)
})

export const idParamSchema = z.object({ id: z.uuid() })
