import { parseApiError } from './apiError'
import type { TokenStore } from './tokenStore'

export interface RequestOptions {
  method?: string
  body?: unknown
  signal?: AbortSignal
  /** Sin Bearer y sin reintento por 401 (p. ej. /auth/refresh). */
  skipAuth?: boolean
  /** Cabeceras adicionales (p. ej. Idempotency-Key). */
  extraHeaders?: Record<string, string>
}

export interface HttpClient {
  baseUrl: string
  request<T>(path: string, options?: RequestOptions): Promise<T>
  /** POST con respuesta en streaming (SSE): devuelve la Response ya validada (2xx). */
  stream(path: string, options?: RequestOptions): Promise<Response>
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

  async function send(
    path: string,
    { method = 'GET', body, signal, skipAuth, extraHeaders }: RequestOptions,
  ): Promise<Response> {
    const headers: Record<string, string> = { ...extraHeaders }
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

  /** Respuesta OK (tras un único refresh si hubo 401); lanza ApiError si no. */
  async function okResponse(path: string, options: RequestOptions): Promise<Response> {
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
    return res
  }

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const res = await okResponse(path, options)
    if (res.status === 204) return undefined as T
    return (await res.json()) as T
  }

  const stream = (path: string, options: RequestOptions = {}) =>
    okResponse(path, { method: 'POST', ...options, extraHeaders: { Accept: 'text/event-stream', ...options.extraHeaders } })

  return { baseUrl, request, stream }
}
