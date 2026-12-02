import type { ChatGateway } from '../ports/ChatGateway'
import type { ChatStreamEvent, ResumeRequest } from '@/domain/entities/Chat'

export interface StreamHandlers {
  onEvent: (event: ChatStreamEvent) => void
}

async function consume(stream: AsyncIterable<ChatStreamEvent>, handlers: StreamHandlers): Promise<void> {
  for await (const event of stream) handlers.onEvent(event)
}

export function sendChatMessage(
  chat: ChatGateway,
  conversationId: string,
  text: string,
  handlers: StreamHandlers,
  signal: AbortSignal,
): Promise<void> {
  return consume(chat.sendMessage(conversationId, text, signal), handlers)
}

export function resumeChat(
  chat: ChatGateway,
  conversationId: string,
  request: ResumeRequest,
  handlers: StreamHandlers,
  signal: AbortSignal,
): Promise<void> {
  return consume(chat.resume(conversationId, request, signal), handlers)
}
