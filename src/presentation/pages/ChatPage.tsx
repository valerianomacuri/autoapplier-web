import { useParams } from 'react-router'
import { ConversationView } from '@/presentation/components/chat/ConversationView'
import { NewChatView } from '@/presentation/components/chat/NewChatView'

export function ChatPage() {
  const { conversationId } = useParams()
  // `key` fuerza un montaje limpio al cambiar de conversación (corta el stream anterior).
  return conversationId ? <ConversationView key={conversationId} id={conversationId} /> : <NewChatView />
}
