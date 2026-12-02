import { Router } from 'express'
import {
  bulkStatusBodySchema,
  idParamSchema,
  listQuerySchema,
  statusBodySchema,
  taskBodySchema
} from './tasks.schema.js'
import * as tasks from './tasks.service.js'

export const tasksRouter = Router()

tasksRouter.get('/', async (req, res) => {
  const query = listQuerySchema.parse(req.query)
  res.json(await tasks.listTasks(req.supabase, query))
})

tasksRouter.get('/count', async (req, res) => {
  res.json({ data: await tasks.countTasks(req.supabase) })
})

tasksRouter.post('/', async (req, res) => {
  const body = taskBodySchema.parse(req.body)
  res.status(201).json({ data: await tasks.createTask(req.supabase, req.user.id, body) })
})

// Registered before "/:id" routes so that "bulk" is not read as an id.
tasksRouter.patch('/bulk/status', async (req, res) => {
  const { ids, status } = bulkStatusBodySchema.parse(req.body)
  res.json({ data: await tasks.bulkUpdateStatus(req.supabase, ids, status) })
})

tasksRouter.put('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params)
  const body = taskBodySchema.parse(req.body)
  res.json({ data: await tasks.updateTask(req.supabase, id, body) })
})

tasksRouter.patch('/:id/status', async (req, res) => {
  const { id } = idParamSchema.parse(req.params)
  const { status } = statusBodySchema.parse(req.body)
  res.json({ data: await tasks.updateTask(req.supabase, id, { status }) })
})

tasksRouter.delete('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params)
  await tasks.deleteTask(req.supabase, id)
  res.status(204).end()
})
