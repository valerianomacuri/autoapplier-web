import { Loader2 } from 'lucide-react'

export function Spinner({ label = 'Cargando' }: { label?: string }) {
  return <Loader2 role="status" aria-label={label} className="size-5 animate-spin text-text-muted" />
}
