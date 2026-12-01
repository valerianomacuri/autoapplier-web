// Composition root: instancia los repositorios de infrastructure y los expone como `deps`.
// En W0 no hay implementaciones todavía; cada fase añade sus ports aquí.
export interface Deps {
  // ports: AuthGateway, JobsRepository, ... (se añaden en W1+)
  readonly _placeholder?: never
}

export function createContainer(): Deps {
  return {}
}

export const deps: Deps = createContainer()
