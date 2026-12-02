import type { InterviewsRepository } from '@/application/ports/InterviewsRepository'
import type { Interview } from '@/domain/entities/Interview'
import type { HttpClient } from '../http/httpClient'

export function createInterviewsRepository(http: HttpClient): InterviewsRepository {
  return {
    list({ status, type }) {
      const params = new URLSearchParams({ status })
      if (type) params.set('type', type)
      return http.request<Interview[]>(`/interviews?${params}`)
    },
    create: (input) => http.request<Interview>('/interviews', { method: 'POST', body: input }),
    update: (id, patch) => http.request<Interview>(`/interviews/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),
    remove: (id) => http.request<void>(`/interviews/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  }
}
