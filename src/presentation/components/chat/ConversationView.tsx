import { useState } from 'react'
import { useLocation } from 'react-router'
import type { ChatHistory } from '@/domain/entities/Chat'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { useChatHistory } from '@/presentation/queries/useConversations'
import { ConversationLive } from './ConversationLive'

const EMPTY_HISTORY: ChatHistory = { messages: [], pendingInterrupt: null }

function initialMessageFrom(state: unknown): string | undefined {
  if (typeof state === 'object' && state !== null && 'initialMessage' in state && typeof state.initialMessage === 'string') {
    return state.initialMessage
  }
  return undefined
}

/** Carga el historial (mensajes + interrupt pendiente) y monta el chat vivo. */
export function ConversationView({ id }: { id: string }) {
  const location = useLocation()
  // Se captura al montar: ConversationLive limpia el state de navegación después.
  const [initialMessage] = useState(() => initialMessageFrom(location.state))
  const history = useChatHistory(id, !initialMessage)

  if (initialMessage) return <ConversationLive id={id} history={EMPTY_HISTORY} initialMessage={initialMessage} />

  if (history.isError) {
    return (
      <div className="mx-auto max-w-3xl p-4">
        <ErrorBanner error={history.error} onRetry={() => void history.refetch()} />
      </div>
    )
  }
  if (!history.data) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4 p-4" aria-busy="true" aria-label="Cargando conversación">
        <Skeleton className="ml-auto h-10 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-16 w-5/6" />
      </div>
    )
  }
  return <ConversationLive id={id} history={history.data} />
}
