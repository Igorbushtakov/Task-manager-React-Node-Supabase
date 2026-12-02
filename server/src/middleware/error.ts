import type { NextFunction, Request, Response } from 'express'
import { ZodError, z } from 'zod'
import { HttpError } from '../lib/http-error.js'

export function notFound(_req: Request, _res: Response) {
  throw new HttpError(404, 'Route not found')
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(422).json({ message: 'Validation failed', errors: z.flattenError(err).fieldErrors })
    return
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message, details: err.details })
    return
  }

  // Malformed JSON body from express.json()
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ message: 'Malformed JSON body' })
    return
  }

  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
}
