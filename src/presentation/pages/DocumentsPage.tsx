import { errorMessage } from '@/domain/apiErrorMessages'
import { FileText } from 'lucide-react'
import { useState } from 'react'
import type { KnowledgeDocument } from '@/domain/entities/KnowledgeDocument'
import { DocumentRow } from '@/presentation/components/documents/DocumentRow'
import { UploadZone } from '@/presentation/components/documents/UploadZone'
import { ConfirmDialog } from '@/presentation/components/ui/ConfirmDialog'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { useToast } from '@/presentation/components/ui/Toast'
import { useDeleteDocument, useDocuments, useUploadDocument } from '@/presentation/queries/useDocuments'

export function DocumentsPage() {
  const toast = useToast()
  const [deleting, setDeleting] = useState<KnowledgeDocument | null>(null)
  const { data, isLoading, isError, error, refetch } = useDocuments()
  const upload = useUploadDocument()
  const remove = useDeleteDocument()

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-4">
      <p className="text-sm text-text-muted">
        El agente usa estos documentos para personalizar tus emails y respuestas. Incluye tu CV, proyectos y logros con cifras
        concretas.
      </p>

      <UploadZone
        busy={upload.isPending}
        onUpload={(file, kind) =>
          upload.mutate(
            { file, kind },
            { onSuccess: () => toast('Documento subido'), onError: (e) => toast(errorMessage(e)) },
          )
        }
      />

      {isError ? (
        <ErrorBanner error={error} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Cargando documentos">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <EmptyState icon={FileText} title="Aún no has subido documentos." />
      ) : (
        <ul className="flex flex-col gap-2">
          {data.map((d) => (
            <DocumentRow key={d.id} document={d} onDelete={setDeleting} />
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Eliminar documento"
        message={`El agente dejará de usar este documento${deleting ? ` (${deleting.filename})` : ''}.`}
        busy={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast('Documento eliminado')
              setDeleting(null)
            },
            onError: (e) => {
              toast(errorMessage(e))
              setDeleting(null)
            },
          })
        }}
      />
    </div>
  )
}
