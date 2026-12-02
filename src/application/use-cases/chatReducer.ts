import type { ChatHistory, ChatMessage, ChatStreamEvent, Interrupt } from '@/domain/entities/Chat'

export interface ChatError {
  code: string
  message: string
  retryable: boolean
  requestId?: string | null
}

export interface ChatState {
  messages: ChatMessage[]
  interrupt: Interrupt | null
  /** Etiqueta del último evento `status` mientras hay un run activo. */
  status: string | null
  running: boolean
  error: ChatError | null
  /** Última decisión HITL tomada en esta sesión ("No guardada"). */
  rejectedInterruptId: string | null
}

export type ChatAction =
  | { type: 'reset'; history: ChatHistory }
  | { type: 'user_sent'; id: string; text: string; at: string }
  | { type: 'run_requested' }
  | { type: 'interrupt_decided'; interruptId: string; decision: 'approve' | 'reject' }
  | { type: 'retry' }
  | { type: 'event'; event: ChatStreamEvent }
  | { type: 'failed'; error: ChatError }
  | { type: 'stopped' }

export const initialChatState: ChatState = {
  messages: [],
  interrupt: null,
  status: null,
  running: false,
  error: null,
  rejectedInterruptId: null,
}

function updateLastAssistant(messages: ChatMessage[], fn: (m: ChatMessage) => ChatMessage): ChatMessage[] {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant') return messages.map((m, idx) => (idx === i ? fn(m) : m))
  }
  return messages
}

function ensureAssistant(messages: ChatMessage[], id: string): ChatMessage[] {
  const last = messages[messages.length - 1]
  if (last?.role === 'assistant') return messages
  return [...messages, { id, role: 'assistant', content: '', createdAt: new Date().toISOString() }]
}

function reduceEvent(state: ChatState, event: ChatStreamEvent): ChatState {
  switch (event.type) {
    case 'run_started':
      return {
        ...state,
        running: true,
        error: null,
        status: null,
        messages: [
          ...state.messages,
          { id: `run-${event.data.runId}`, role: 'assistant', content: '', createdAt: new Date().toISOString() },
        ],
      }
    case 'status':
      return { ...state, status: event.data.label }
    case 'token':
      return {
        ...state,
        messages: updateLastAssistant(ensureAssistant(state.messages, event.data.messageId), (m) => ({
          ...m,
          id: event.data.messageId,
          content: m.content + event.data.delta,
        })),
      }
    case 'email_draft':
      return {
        ...state,
        messages: updateLastAssistant(ensureAssistant(state.messages, 'draft'), (m) => ({
          ...m,
          artifacts: { ...m.artifacts, emailDraft: event.data },
        })),
      }
    case 'interview_answers':
      return {
        ...state,
        messages: updateLastAssistant(ensureAssistant(state.messages, 'answers'), (m) => ({
          ...m,
          artifacts: { ...m.artifacts, interviewAnswers: event.data },
        })),
      }
    case 'interrupt':
      return { ...state, interrupt: event.data, rejectedInterruptId: null }
    case 'job_saved':
      return {
        ...state,
        interrupt: null,
        messages: updateLastAssistant(ensureAssistant(state.messages, 'saved'), (m) => ({
          ...m,
          artifacts: { ...m.artifacts, savedJobId: event.data.jobId },
        })),
      }
    case 'error':
      return { ...state, error: event.data, status: null }
    case 'done':
      return {
        ...state,
        running: false,
        status: null,
        messages: updateLastAssistant(state.messages, (m) => ({ ...m, id: event.data.messageId })),
      }
  }
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'reset':
      return { ...initialChatState, messages: action.history.messages, interrupt: action.history.pendingInterrupt }
    case 'user_sent':
      return {
        ...state,
        error: null,
        rejectedInterruptId: null,
        // Un mensaje nuevo con interrupt pendiente lo resuelve como reject en el backend.
        interrupt: null,
        running: true,
        messages: [...state.messages, { id: action.id, role: 'user', content: action.text, createdAt: action.at }],
      }
    case 'run_requested':
      return { ...state, running: true, error: null }
    case 'interrupt_decided':
      return {
        ...state,
        running: true,
        error: null,
        interrupt: null,
        rejectedInterruptId: action.decision === 'reject' ? action.interruptId : null,
      }
    case 'retry': {
      // Quita el mensaje parcial del asistente que falló; el último mensaje del usuario se reenvía.
      const last = state.messages[state.messages.length - 1]
      const messages = last?.role === 'assistant' ? state.messages.slice(0, -1) : state.messages
      return { ...state, messages, error: null, running: true }
    }
    case 'event':
      return reduceEvent(state, action.event)
    case 'failed':
      return { ...state, running: false, status: null, error: action.error }
    case 'stopped':
      return { ...state, running: false, status: null }
  }
}
