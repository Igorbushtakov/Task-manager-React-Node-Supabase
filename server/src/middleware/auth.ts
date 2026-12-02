import type { NextFunction, Request, Response } from 'express'
import { HttpError } from '../lib/http-error.js'
import { createUserClient, supabaseAuth } from '../lib/supabase.js'

/**
 * Requires a Supabase access token in `Authorization: Bearer <token>`.
 * getClaims verifies the signature against the project's public keys
 * (cached), and falls back to asking the Auth server for projects that
 * still sign tokens with a shared secret.
 */
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : ''

  if (!token) {
    throw new HttpError(401, 'Missing access token')
  }

  const { data, error } = await supabaseAuth.auth.getClaims(token)

  if (error || !data?.claims.sub) {
    throw new HttpError(401, 'Invalid or expired access token')
  }

  req.user = { id: data.claims.sub, email: data.claims.email ?? null }
  req.supabase = createUserClient(token)
  next()
}
