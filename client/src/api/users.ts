import { http } from '@/lib/api'
import type { Profile } from '@/types'

export const usersApi = {
  me: () => http.get<{ data: Profile }>('/me').then((res) => res.data.data),
  updateMe: (payload: { full_name: string }) =>
    http.patch<{ data: Profile }>('/me', payload).then((res) => res.data.data),
  list: () => http.get<{ data: Profile[] }>('/users').then((res) => res.data.data)
}
