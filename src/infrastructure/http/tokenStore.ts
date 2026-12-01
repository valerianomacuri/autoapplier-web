// Access token solo en memoria (nunca localStorage/sessionStorage).
type Listener = (token: string | null) => void

export interface TokenStore {
  get(): string | null
  set(token: string | null): void
  subscribe(listener: Listener): () => void
}

export function createTokenStore(): TokenStore {
  let token: string | null = null
  const listeners = new Set<Listener>()
  return {
    get: () => token,
    set(next) {
      token = next
      listeners.forEach((l) => l(token))
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
