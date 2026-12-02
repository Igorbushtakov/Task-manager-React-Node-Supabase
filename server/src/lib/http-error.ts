export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown
  ) {
    super(message)
  }
}

interface PostgrestLikeError {
  code?: string
  message: string
}

/** Maps a Supabase/PostgREST error to an HTTP error. */
export function fromSupabase(error: PostgrestLikeError): HttpError {
  switch (error.code) {
    case 'PGRST116': // no rows for .single()
      return new HttpError(404, 'Not found')
    case '23503': // foreign key violation
      return new HttpError(400, 'Referenced record does not exist')
    case '23514': // check constraint
    case '22P02': // invalid input syntax
      return new HttpError(400, 'Invalid data')
    case '42501': // RLS or missing grant
      return new HttpError(403, 'You are not allowed to do this')
    default:
      console.error('[supabase]', error.code, error.message)
      return new HttpError(500, 'Database request failed')
  }
}
