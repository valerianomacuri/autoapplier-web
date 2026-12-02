import type { KnowledgeRepository } from '@/application/ports/KnowledgeRepository'
import type { KnowledgeDocument } from '@/domain/entities/KnowledgeDocument'
import type { HttpClient } from '../http/httpClient'

export function createKnowledgeRepository(http: HttpClient): KnowledgeRepository {
  return {
    list: () => http.request<KnowledgeDocument[]>('/knowledge/documents'),
    upload(file, kind) {
      const form = new FormData()
      form.append('file', file)
      form.append('kind', kind)
      return http.request<KnowledgeDocument>('/knowledge/documents', { method: 'POST', body: form })
    },
    remove: (id) => http.request<void>(`/knowledge/documents/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  }
}
