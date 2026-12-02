import type { AdminRepository } from '@/application/ports/AdminRepository'
import type { AdminUser } from '@/domain/entities/AdminUser'
import type { Paginated } from '@/domain/entities/Paginated'
import type { User } from '@/domain/entities/User'
import type { HttpClient } from '../http/httpClient'

export function createAdminRepository(http: HttpClient): AdminRepository {
  return {
    listUsers: (limit, offset) =>
      http.request<Paginated<AdminUser>>(`/admin/users?${new URLSearchParams({ limit: String(limit), offset: String(offset) })}`),
    updateUser: (id, patch) =>
      http.request<User>(`/admin/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),
  }
}
