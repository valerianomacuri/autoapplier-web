import { Upload } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import type { DocumentKind } from '@/domain/enums'
import { documentKindLabels } from '@/domain/labels'
import { ALLOWED_DOCUMENT_EXTENSIONS, validateDocumentFile } from '@/domain/rules'
import { Select } from '@/presentation/components/ui/Select'
import { Spinner } from '@/presentation/components/ui/Spinner'

interface UploadZoneProps {
  busy: boolean
  onUpload: (file: File, kind: DocumentKind) => void
}

export function UploadZone({ busy, onUpload }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [kind, setKind] = useState<DocumentKind | ''>('')
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = (file: File | undefined) => {
    if (!file) return
    if (!kind) return setError('Elige primero el tipo de documento.')
    const problem = validateDocumentFile(file.name, file.size)
    if (problem) return setError(problem)
    setError(null)
    onUpload(file, kind)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (!busy) handleFile(e.dataTransfer.files[0])
  }

  return (
    <div className="space-y-3">
      <div className="sm:w-64">
        <label htmlFor="document-kind" className="mb-1 block text-sm font-medium">
          Tipo de documento
        </label>
        <Select
          id="document-kind"
          value={kind}
          onChange={(e) => {
            setKind(e.target.value as DocumentKind | '')
            setError(null)
          }}
        >
          <option value="">Selecciona un tipo…</option>
          {(Object.keys(documentKindLabels) as DocumentKind[]).map((k) => (
            <option key={k} value={k}>
              {documentKindLabels[k]}
            </option>
          ))}
        </Select>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center ${
          dragging ? 'border-text bg-surface-2' : 'border-border'
        }`}
      >
        {busy ? <Spinner label="Subiendo documento" /> : <Upload aria-hidden className="size-6 text-text-muted" />}
        <p className="text-sm text-text-muted">Arrastra un archivo aquí o</p>
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 disabled:opacity-50"
        >
          Seleccionar archivo
        </button>
        <p className="text-xs text-text-muted">PDF, DOCX, MD o TXT · máx. 10 MB</p>
        <input
          ref={inputRef}
          type="file"
          hidden
          aria-label="Archivo a subir"
          accept={ALLOWED_DOCUMENT_EXTENSIONS.join(',')}
          onChange={(e) => {
            handleFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
