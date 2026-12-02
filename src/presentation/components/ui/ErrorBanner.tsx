import { errorMessage } from '@/domain/apiErrorMessages'
import { Button } from './Button'

/** Banner de error con el mensaje del ApiError (duck-typing: presentation no importa infrastructure). */
export function ErrorBanner({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = errorMessage(error)
  const requestId =
    typeof error === 'object' && error !== null && 'requestId' in error && typeof error.requestId === 'string'
      ? error.requestId
      : null
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-4 text-sm">
      <div>
        <p className="text-danger">{message}</p>
        {requestId && <p className="mt-1 text-xs text-text-muted">ID de solicitud: {requestId}</p>}
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
