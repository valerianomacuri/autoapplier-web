import { MessageSquare } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { ChatHistory } from '@/domain/entities/Chat'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { useChatStream } from '@/presentation/hooks/useChatStream'
import { Composer } from './Composer'
import { MessageList } from './MessageList'

interface ConversationLiveProps {
  id: string
  history: ChatHistory
  /** Primer mensaje enviado desde "nuevo chat": se envía una sola vez al montar. */
  initialMessage?: string
}

export function ConversationLive({ id, history, initialMessage }: ConversationLiveProps) {
  const { state, send, resume, retry, stop } = useChatStream(id, history)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const sent = useRef(false)

  // setTimeout(0): en StrictMode el efecto se monta/desmonta/monta y solo la última pasada envía.
  useEffect(() => {
    if (!initialMessage || sent.current) return
    const timer = window.setTimeout(() => {
      sent.current = true
      // Limpia el state de navegación para que recargar no reenvíe el mensaje.
      navigate(pathname, { replace: true, state: null })
      void send(initialMessage)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [initialMessage, navigate, pathname, send])

  const empty = state.messages.length === 0 && !state.running && !state.interrupt && !initialMessage

  return (
    <div className="flex h-full flex-col">
      {empty ? (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <EmptyState icon={MessageSquare} title="Esta conversación está vacía. Pega una job description o preguntas de entrevista para empezar." />
        </div>
      ) : (
        <MessageList state={state} conversationId={id} onResume={resume} onRetry={retry} />
      )}
      <div className="mx-auto w-full max-w-3xl px-4 pb-4">
        <Composer running={state.running} onSend={send} onStop={stop} autoFocus />
      </div>
    </div>
  )
}
