import type { ApplicationsRepository } from '@/application/ports/ApplicationsRepository'
import type { ApplicationDay } from '@/domain/entities/ApplicationDay'
import type { HttpClient } from '../http/httpClient'

export function createApplicationsRepository(http: HttpClient): ApplicationsRepository {
  return {
    listDays({ from, to }) {
      const params = new URLSearchParams()
      if (from) params.set('from', from)
      if (to) params.set('to', to)
      const qs = params.toString()
      return http.request<ApplicationDay[]>(`/applications/days${qs ? `?${qs}` : ''}`)
    },
    addToDay: (day, amount) =>
      http.request<ApplicationDay>('/applications/days/add', { method: 'POST', body: { day, amount } }),
    setDay: (day, count) => http.request<ApplicationDay>(`/applications/days/${day}`, { method: 'PUT', body: { count } }),
    removeDay: (day) => http.request<void>(`/applications/days/${day}`, { method: 'DELETE' }),
  }
}
