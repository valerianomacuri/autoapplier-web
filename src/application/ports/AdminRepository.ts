import type { AdminUser, AdminUserPatch } from '@/domain/entities/AdminUser'
import type { Paginated } from '@/domain/entities/Paginated'
import type { User } from '@/domain/entities/User'

export interface AdminRepository {
  listUsers(limit: number, offset: number): Promise<Paginated<AdminUser>>
  updateUser(id: string, patch: AdminUserPatch): Promise<User>
}
