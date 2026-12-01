import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Session, User } from '@/domain/entities/User'
import { useDeps } from '@/app/DepsProvider'

type AuthState =
  | { status: 'loading'; user: null }
  | { status: 'anonymous'; user: null }
  | { status: 'authenticated'; user: User }

interface AuthContextValue {
  status: AuthState['status']
  user: User | null
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const REFRESH_MARGIN_S = 60

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth } = useDeps()
  const queryClient = useQueryClient()
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null })
  const [expiresIn, setExpiresIn] = useState<number | null>(null)
  // Evita doble refresh en StrictMode (la cookie de refresh puede rotar).
  const bootstrap = useRef<Promise<Session | null> | null>(null)

  const applySession = useCallback((s: Session | null) => {
    setState(s ? { status: 'authenticated', user: s.user } : { status: 'anonymous', user: null })
    setExpiresIn(s ? s.expiresIn : null)
  }, [])

  useEffect(() => {
    bootstrap.current ??= auth.refresh().catch(() => null)
    let cancelled = false
    void bootstrap.current.then((s) => {
      if (!cancelled) applySession(s)
    })
    return () => {
      cancelled = true
    }
  }, [auth, applySession])

  // Sesión caducada de forma irrecuperable (refresh fallido tras 401).
  useEffect(
    () =>
      auth.onSessionExpired(() => {
        queryClient.clear()
        applySession(null)
      }),
    [auth, queryClient, applySession],
  )

  // Refresh silencioso a `expiresIn - 60 s`.
  useEffect(() => {
    if (expiresIn === null) return
    const delayMs = Math.max(expiresIn - REFRESH_MARGIN_S, 5) * 1000
    const id = window.setTimeout(() => {
      auth.refresh().then(applySession, () => applySession(null))
    }, delayMs)
    return () => window.clearTimeout(id)
  }, [auth, expiresIn, applySession])

  const logout = useCallback(async () => {
    try {
      await auth.logout()
    } finally {
      queryClient.clear()
      applySession(null)
    }
  }, [auth, queryClient, applySession])

  const value = useMemo<AuthContextValue>(
    () => ({ status: state.status, user: state.user, logout }),
    [state, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return value
}
