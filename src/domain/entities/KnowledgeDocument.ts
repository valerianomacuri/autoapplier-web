import type { DocumentKind, DocumentStatus } from '../enums'

export interface KnowledgeDocument {
  id: string
  filename: string
  mimeType: string
  kind: DocumentKind
  sizeBytes: number
  status: DocumentStatus
  errorMessage: string | null
  chunkCount: number | null
  createdAt: string
}
