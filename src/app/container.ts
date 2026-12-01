// Composition root: instancia los repositorios de infrastructure y los expone como `deps`.
import type { AuthGateway } from '@/application/ports/AuthGateway'
import { createHttpClient, type HttpClient } from '@/infrastructure/http/httpClient'
import { createTokenStore } from '@/infrastructure/http/tokenStore'
import { createAuthGateway, createSessionExpiry } from '@/infrastructure/repositories/HttpAuthGateway'

export interface Deps {
  readonly auth: AuthGateway
  /** Cliente HTTP compartido; los repositorios de W2+ se construyen sobre él. */
  readonly http: HttpClient
}

export function createContainer(): Deps {
  const tokenStore = createTokenStore()
  const expiry = createSessionExpiry()
  // eslint-disable-next-line prefer-const -- referencia tardía: el cliente necesita el gateway para refrescar
  let auth: AuthGateway
  const http = createHttpClient({
    baseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1',
    tokenStore,
    refreshToken: async () => (await auth.refresh()).accessToken,
    onSessionExpired: expiry.emit,
  })
  auth = createAuthGateway(http, tokenStore, expiry)
  return { auth, http }
}

export const deps: Deps = createContainer()
