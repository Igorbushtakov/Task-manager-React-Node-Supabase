import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { requireAuth } from './middleware/auth.js'
import { errorHandler, notFound } from './middleware/error.js'
import { tasksRouter } from './modules/tasks/tasks.routes.js'
import { usersRouter } from './modules/users/users.routes.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(cors({ origin: env.clientOrigins }))
  app.use(express.json({ limit: '100kb' }))

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  const api = express.Router()
  api.use(requireAuth)
  api.use(usersRouter)
  api.use('/tasks', tasksRouter)

  app.use('/api/v1', api)
  app.use(notFound)
  app.use(errorHandler)

  return app
}
