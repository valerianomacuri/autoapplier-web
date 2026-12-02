import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeps } from '@/app/DepsProvider'
import type { DocumentKind } from '@/domain/enums'
import { hasPendingDocuments } from '@/domain/rules'
import { keys } from './keys'

export function useDocuments() {
  const { knowledge } = useDeps()
  return useQuery({
    queryKey: keys.documents.list,
    queryFn: () => knowledge.list(),
    // Polling cada 2 s solo mientras algún documento esté pendiente o procesando.
    refetchInterval: (query) => (hasPendingDocuments(query.state.data) ? 2000 : false),
  })
}

export function useUploadDocument() {
  const { knowledge } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ file, kind }: { file: File; kind: DocumentKind }) => knowledge.upload(file, kind),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.documents.all }),
  })
}

export function useDeleteDocument() {
  const { knowledge } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => knowledge.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.documents.all }),
  })
}
