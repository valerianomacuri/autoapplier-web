import type { AuthGateway } from '@/application/ports/AuthGateway'
import type { Session, User } from '@/domain/entities/User'
import type { HttpClient } from '../http/httpClient'
import type { TokenStore } from '../http/tokenStore'

export interface SessionExpiry {
  emit(): void
  subscribe(listener: () => void): () => void
}

export function createSessionExpiry(): SessionExpiry {
  const listeners = new Set<() => void>()
  return {
    emit: () => listeners.forEach((l) => l()),
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export function createAuthGateway(http: HttpClient, tokenStore: TokenStore, expiry: SessionExpiry): AuthGateway {
  return {
    async refresh(): Promise<Session> {
      const session = await http.request<Session>('/auth/refresh', { method: 'POST', skipAuth: true })
      tokenStore.set(session.accessToken)
      return session
    },
    async logout() {
      try {
        await http.request<void>('/auth/logout', { method: 'POST' })
      } finally {
        tokenStore.set(null)
      }
    },
    me: () => http.request<User>('/auth/me'),
    googleLoginUrl: () => `${http.baseUrl}/auth/google/login`,
    onSessionExpired: (listener) => expiry.subscribe(listener),
  }
}
