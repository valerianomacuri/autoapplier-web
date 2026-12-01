import { createContext, useContext, type ReactNode } from 'react'
import type { Deps } from './container'

const DepsContext = createContext<Deps | null>(null)

export function DepsProvider({ deps, children }: { deps: Deps; children: ReactNode }) {
  return <DepsContext.Provider value={deps}>{children}</DepsContext.Provider>
}

export function useDeps(): Deps {
  const value = useContext(DepsContext)
  if (!value) throw new Error('useDeps debe usarse dentro de <DepsProvider>')
  return value
}
