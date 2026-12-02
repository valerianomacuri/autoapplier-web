import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeps } from '@/app/DepsProvider'
import { keys } from './keys'

export function useConversations() {
  const { chat } = useDeps()
  return useQuery({ queryKey: keys.conversations.list, queryFn: () => chat.listConversations() })
}

export function useChatHistory(id: string, enabled = true) {
  const { chat } = useDeps()
  return useQuery({
    queryKey: keys.conversations.history(id),
    queryFn: () => chat.history(id),
    enabled,
    // El estado vivo del chat se siembra una vez por montaje: siempre pedir datos frescos.
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
}

export function useCreateConversation() {
  const { chat } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => chat.createConversation(),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.conversations.list }),
  })
}

export function useRenameConversation() {
  const { chat } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) => chat.renameConversation(id, title),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.conversations.list }),
  })
}

export function useDeleteConversation() {
  const { chat } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => chat.deleteConversation(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.conversations.list }),
  })
}
