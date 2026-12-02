import { parseApiError } from './apiError'
import type { TokenStore } from './tokenStore'

export interface RequestOptions {
  method?: string
  body?: unknown
  signal?: AbortSignal
  /** Sin Bearer y sin reintento por 401 (p. ej. /auth/refresh). */
  skipAuth?: boolean
}

export interface HttpClient {
  baseUrl: string
  request<T>(path: string, options?: RequestOptions): Promise<T>
}

interface HttpClientConfig {
  baseUrl: string
  tokenStore: TokenStore
  /** Hace el refresh y devuelve el nuevo access token (o lanza). */
  refreshToken: () => Promise<string>
  onSessionExpired: () => void
}

export function createHttpClient({ baseUrl, tokenStore, refreshToken, onSessionExpired }: HttpClientConfig): HttpClient {
  // Mutex: peticiones concurrentes con 401 comparten un único refresh.
  let refreshing: Promise<string> | null = null
  const sharedRefresh = () => {
    refreshing ??= refreshToken().finally(() => {
      refreshing = null
    })
    return refreshing
  }

  async function send(path: string, { method = 'GET', body, signal, skipAuth }: RequestOptions): Promise<Response> {
    const headers: Record<string, string> = {}
    // FormData: el navegador fija el Content-Type multipart con su boundary.
    const isForm = body instanceof FormData
    if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
    const token = tokenStore.get()
    if (!skipAuth && token) headers.Authorization = `Bearer ${token}`
    return fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      credentials: 'include',
      signal,
    })
  }

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    let res = await send(path, options)
    if (res.status === 401 && !options.skipAuth) {
      try {
        await sharedRefresh()
      } catch {
        tokenStore.set(null)
        onSessionExpired()
        throw await parseApiError(res)
      }
      res = await send(path, options)
    }
    if (!res.ok) throw await parseApiError(res)
    if (res.status === 204) return undefined as T
    return (await res.json()) as T
  }

  return { baseUrl, request }
}
