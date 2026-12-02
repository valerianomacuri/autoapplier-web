import type { KnowledgeDocument } from '@/domain/entities/KnowledgeDocument'
import type { DocumentKind } from '@/domain/enums'

export interface KnowledgeRepository {
  list(): Promise<KnowledgeDocument[]>
  upload(file: File, kind: DocumentKind): Promise<KnowledgeDocument>
  remove(id: string): Promise<void>
}
