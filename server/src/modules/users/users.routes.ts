import { Router } from 'express'
import { z } from 'zod'
import { fromSupabase } from '../../lib/http-error.js'

export const PROFILE_COLUMNS = 'id, email, full_name, avatar_url'

const updateProfileSchema = z.object({
  full_name: z.string().trim().min(1).max(100)
})

export const usersRouter = Router()

/** The signed-in user's profile. */
usersRouter.get('/me', async (req, res) => {
  const { data, error } = await req.supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', req.user.id)
    .single()

  if (error) throw fromSupabase(error)
  res.json({ data })
})

usersRouter.patch('/me', async (req, res) => {
  const body = updateProfileSchema.parse(req.body)

  const { data, error } = await req.supabase
    .from('profiles')
    .update(body)
    .eq('id', req.user.id)
    .select(PROFILE_COLUMNS)
    .single()

  if (error) throw fromSupabase(error)
  res.json({ data })
})

/** Everyone a task can be assigned to. */
usersRouter.get('/users', async (req, res) => {
  const { data, error } = await req.supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .order('full_name', { ascending: true })

  if (error) throw fromSupabase(error)
  res.json({ data })
})
