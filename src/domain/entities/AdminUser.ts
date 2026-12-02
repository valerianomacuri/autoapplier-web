import type { Role } from '../enums'
import type { User } from './User'

export interface AdminUser extends User {
  isActive: boolean
  createdAt: string
}

export interface AdminUserPatch {
  role?: Role
  isActive?: boolean
}
