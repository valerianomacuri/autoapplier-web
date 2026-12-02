import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useReducer, useRef } from 'react'
import { useDeps } from '@/app/DepsProvider'
import { chatReducer, initialChatState, type ChatError } from '@/application/use-cases/chatReducer'
import { resumeChat, sendChatMessage } from '@/application/use-cases/sendChatMessage'
import type { ChatHistory, ChatStreamEvent, ResumeRequest } from '@/domain/entities/Chat'
import { useToast } from '@/presentation/components/ui/Toast'
import { keys } from '@/presentation/queries/keys'

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

/** Convierte cualquier fallo (ApiError por duck-typing, red…) en un ChatError mostrable. */
function toChatError(e: unknown): ChatError {
  if (e instanceof Error && 'status' in e && isRecord(e)) {
    const code = typeof e.code === 'string' ? e.code : 'UNKNOWN_ERROR'
    const retryable = isRecord(e.details) && e.details.retryable === true
    const requestId = typeof e.requestId === 'string' ? e.requestId : null
    return { code, message: e.message, retryable: retryable || e.status === 429, requestId }
  }
  // Fallo de red / stream cortado: se puede reintentar.
  return { code: 'NETWORK_ERROR', message: 'Se perdió la conexión con el servidor.', retryable: true }
}

/** Orquesta un run SSE: aplica los eventos con `chatReducer` y gestiona abort, toasts e invalidaciones. */
export function useChatStream(conversationId: string, history: ChatHistory) {
  const { chat } = useDeps()
  const qc = useQueryClient()
  const toast = useToast()
  const [state, dispatch] = useReducer(chatReducer, history, (h) => ({
    ...initialChatState,
    messages: h.messages,
    interrupt: h.pendingInterrupt,
  }))
  const abortRef = useRef<AbortController | null>(null)

  // Al salir de la conversación se corta el stream en curso.
  useEffect(
    () => () => {
      abortRef.current?.abort()
    },
    [],
  )

  const onEvent = useCallback(
    (event: ChatStreamEvent) => {
      dispatch({ type: 'event', event })
      if (event.type === 'job_saved') {
        toast('Posición guardada')
        void qc.invalidateQueries({ queryKey: keys.jobs.all })
      }
      if (event.type === 'done') void qc.invalidateQueries({ queryKey: keys.conversations.list })
    },
    [qc, toast],
  )

  const run = useCallback(
    async (start: (signal: AbortSignal) => Promise<void>) => {
      abortRef.current?.abort()
      const ctrl = new AbortController()
      abortRef.current = ctrl
      try {
        await start(ctrl.signal)
        // Si el stream terminó sin `done` (desconexión), se libera el estado de "en curso".
        dispatch({ type: 'stopped' })
      } catch (e) {
        if (ctrl.signal.aborted) {
          dispatch({ type: 'stopped' })
        } else {
          const error = toChatError(e)
          if (error.code === 'CONVERSATION_BUSY') toast('Ya hay una respuesta en curso en esta conversación.')
          dispatch({ type: 'failed', error })
        }
      } finally {
        if (abortRef.current === ctrl) abortRef.current = null
        void qc.invalidateQueries({ queryKey: keys.conversations.list })
      }
    },
    [qc, toast],
  )

  const send = useCallback(
    (text: string) => {
      dispatch({ type: 'user_sent', id: `local-${crypto.randomUUID()}`, text, at: new Date().toISOString() })
      return run((signal) => sendChatMessage(chat, conversationId, text, { onEvent }, signal))
    },
    [chat, conversationId, onEvent, run],
  )

  const resume = useCallback(
    (request: ResumeRequest) => {
      dispatch({ type: 'interrupt_decided', interruptId: request.interruptId, decision: request.decision })
      return run((signal) => resumeChat(chat, conversationId, request, { onEvent }, signal))
    },
    [chat, conversationId, onEvent, run],
  )

  const lastUserText = state.messages.findLast((m) => m.role === 'user')?.content ?? null
  const retry = useCallback(() => {
    if (!lastUserText) return
    dispatch({ type: 'retry' })
    return run((signal) => sendChatMessage(chat, conversationId, lastUserText, { onEvent }, signal))
  }, [chat, conversationId, lastUserText, onEvent, run])

  const stop = useCallback(() => abortRef.current?.abort(), [])

  return { state, send, resume, retry, stop }
}
