import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Trash2 } from 'lucide-react'
import type { KnowledgeDocument } from '@/domain/entities/KnowledgeDocument'
import { documentKindLabels, documentStatusLabels } from '@/domain/labels'
import { formatBytes } from '@/domain/rules'
import { Badge } from '@/presentation/components/ui/Badge'
import { Spinner } from '@/presentation/components/ui/Spinner'

interface DocumentRowProps {
  document: KnowledgeDocument
  onDelete: (document: KnowledgeDocument) => void
}

function StatusBadge({ document: d }: { document: KnowledgeDocument }) {
  if (d.status === 'processing')
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
        <Spinner label="Procesando" /> {documentStatusLabels.processing}
      </span>
    )
  if (d.status === 'ready')
    return <Badge tone="success">{`${documentStatusLabels.ready} · ${d.chunkCount ?? 0} fragmentos`}</Badge>
  if (d.status === 'failed') return <Badge tone="danger">{documentStatusLabels.failed}</Badge>
  return <Badge>{documentStatusLabels.pending}</Badge>
}

export function DocumentRow({ document: d, onDelete }: DocumentRowProps) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-xl bg-surface-2 p-4">
      <div className="min-w-0 space-y-1.5">
        <p className="truncate text-sm font-medium">{d.filename}</p>
        <p className="text-xs text-text-muted">
          {documentKindLabels[d.kind]} · {formatBytes(d.sizeBytes)} · {format(new Date(d.createdAt), "d MMM yyyy, HH:mm", { locale: es })}
        </p>
        <StatusBadge document={d} />
        {d.status === 'failed' && d.errorMessage && <p className="text-xs text-danger">{d.errorMessage}</p>}
      </div>
      <button
        type="button"
        aria-label={`Eliminar documento ${d.filename}`}
        onClick={() => onDelete(d)}
        className="shrink-0 rounded-lg p-1.5 text-text-muted hover:bg-surface hover:text-danger"
      >
        <Trash2 aria-hidden className="size-4" />
      </button>
    </li>
  )
}
