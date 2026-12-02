import type { JobsRepository } from '@/application/ports/JobsRepository'
import type { JobPosting } from '@/domain/entities/JobPosting'
import type { Paginated } from '@/domain/entities/Paginated'
import type { HttpClient } from '../http/httpClient'

export function createJobsRepository(http: HttpClient): JobsRepository {
  return {
    list({ q, modality, limit, offset, sort }) {
      const params = new URLSearchParams({ limit: String(limit), offset: String(offset), sort: `${sort.field}:${sort.dir}` })
      if (q) params.set('q', q)
      if (modality) params.set('modality', modality)
      return http.request<Paginated<JobPosting>>(`/jobs?${params}`)
    },
    get: (id) => http.request<JobPosting>(`/jobs/${encodeURIComponent(id)}`),
    update: (id, patch) => http.request<JobPosting>(`/jobs/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),
    remove: (id) => http.request<void>(`/jobs/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    companies: () => http.request<string[]>('/jobs/companies'),
  }
}
