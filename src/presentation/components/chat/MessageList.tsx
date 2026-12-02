import { ArrowDown } from 'lucide-react'
import type { ChatState } from '@/application/use-cases/chatReducer'
import type { ResumeRequest } from '@/domain/entities/Chat'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { useAutoScroll } from '@/presentation/hooks/useAutoScroll'
import { AssistantMessage } from './AssistantMessage'
import { SaveJobConfirmCard } from './SaveJobConfirmCard'
import { UserMessage } from './UserMessage'

interface MessageListProps {
  state: ChatState
  conversationId: string
  onResume: (request: ResumeRequest) => void
  onRetry: () => void
}

export function MessageList({ state, conversationId, onResume, onRetry }: MessageListProps) {
  const { messages, running, status, interrupt, error, rejectedInterruptId } = state
  const last = messages[messages.length - 1]
  // Dispara el auto-scroll con cada cambio de contenido, estado o tarjeta.
  const trigger = `${messages.length}:${last?.content.length ?? 0}:${status}:${interrupt?.id ?? ''}:${error ? 1 : 0}`
  const { ref, onScroll, showButton, scrollToBottom } = useAutoScroll<HTMLDivElement>(trigger)

  const runPlaceholder = running && last?.role === 'user'

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={ref} onScroll={onScroll} className="h-full overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
          {messages.map((m, i) => {
            if (m.role === 'user') return <UserMessage key={i} content={m.content} />
            const live = running && i === messages.length - 1
            if (!live && !m.content && !m.artifacts) return null
            return <AssistantMessage key={i} message={m} conversationId={conversationId} live={live} status={status} />
          })}
          {runPlaceholder && <p className="text-sm text-text-muted" role="status">Pensando…</p>}
          {interrupt && <SaveJobConfirmCard key={interrupt.id} interrupt={interrupt} busy={running} onResolve={onResume} />}
          {rejectedInterruptId && !interrupt && <p className="text-sm text-text-muted">Posición no guardada.</p>}
          {error && (
            <ErrorBanner
              error={Object.assign(new Error(error.message), { requestId: error.requestId ?? undefined })}
              onRetry={error.retryable ? onRetry : undefined}
            />
          )}
        </div>
      </div>
      {showButton && (
        <button
          type="button"
          onClick={scrollToBottom}
          aria-label="Ir al final"
          className="absolute bottom-3 left-1/2 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-surface text-text shadow-md transition hover:bg-surface-2"
        >
          <ArrowDown aria-hidden className="size-4" />
        </button>
      )}
    </div>
  )
}
