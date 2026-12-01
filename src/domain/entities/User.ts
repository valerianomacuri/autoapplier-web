import type { Role } from '../enums'

export interface User {
  id: string
  email: string
  name: string
  avatarUrl: string | null
  role: Role
  gmailConnected: boolean
}

export interface Session {
  accessToken: string
  /** Segundos de vida del access token. */
  expiresIn: number
  user: User
}
