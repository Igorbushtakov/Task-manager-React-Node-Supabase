import axios, { AxiosError } from 'axios'
import { supabase } from './supabase'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 10_000
})

// supabase-js refreshes the session itself; getSession always returns a current token.
http.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// The API rejected the token: the session is gone, so drop it locally too.
// The auth listener then sends the user to the login page.
http.interceptors.response.use(undefined, async (error: AxiosError) => {
  if (error.response?.status === 401) {
    await supabase.auth.signOut({ scope: 'local' })
  }
  return Promise.reject(error)
})

/** A message fit to show to the user, from any thrown value. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    if (message) return message
    if (!error.response) return 'Cannot reach the server. Check that the API is running.'
    return fallback
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}
