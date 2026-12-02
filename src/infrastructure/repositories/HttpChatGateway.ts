import type { ChatGateway } from '@/application/ports/ChatGateway'
import type { ChatHistory, Conversation } from '@/domain/entities/Chat'
import type { HttpClient } from '../http/httpClient'
import { postSse } from '../sse/sseClient'

export function createChatGateway(http: HttpClient): ChatGateway {
  const base = (id: string) => `/chat/conversations/${encodeURIComponent(id)}`
  return {
    listConversations: () => http.request<Conversation[]>('/chat/conversations'),
    createConversation: () => http.request<Conversation>('/chat/conversations', { method: 'POST', body: {} }),
    renameConversation: (id, title) => http.request<Conversation>(base(id), { method: 'PATCH', body: { title } }),
    deleteConversation: (id) => http.request<void>(base(id), { method: 'DELETE' }),
    history: (id) => http.request<ChatHistory>(`${base(id)}/messages`),
    sendMessage: (id, content, signal) => postSse(http, `${base(id)}/messages`, { content }, signal),
    resume: (id, request, signal) => postSse(http, `${base(id)}/resume`, request, signal),
  }
}
