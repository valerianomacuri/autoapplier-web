import type { Session, User } from '@/domain/entities/User'

export interface AuthGateway {
  /** Intercambia la cookie de refresh por una sesión. Lanza ApiError(401) si no hay sesión. */
  refresh(): Promise<Session>
  logout(): Promise<void>
  me(): Promise<User>
  googleLoginUrl(): string
  /** Se invoca cuando la sesión caduca de forma irrecuperable (refresh fallido tras un 401). */
  onSessionExpired(listener: () => void): () => void
}
