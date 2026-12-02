import type { ChatHistory, ChatStreamEvent, Conversation, ResumeRequest } from '@/domain/entities/Chat'

export interface ChatGateway {
  listConversations(): Promise<Conversation[]>
  createConversation(): Promise<Conversation>
  renameConversation(id: string, title: string): Promise<Conversation>
  deleteConversation(id: string): Promise<void>
  history(id: string): Promise<ChatHistory>
  /** SSE: los errores HTTP previos al stream (409, 401…) se lanzan al iterar. */
  sendMessage(id: string, content: string, signal: AbortSignal): AsyncIterable<ChatStreamEvent>
  resume(id: string, request: ResumeRequest, signal: AbortSignal): AsyncIterable<ChatStreamEvent>
}
