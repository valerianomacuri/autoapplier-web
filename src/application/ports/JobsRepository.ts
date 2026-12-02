import type { Modality } from '@/domain/enums'
import type { JobPosting, JobPostingInput } from '@/domain/entities/JobPosting'
import type { Paginated } from '@/domain/entities/Paginated'

export type JobSortField = 'createdAt' | 'company' | 'position'

export interface JobsQuery {
  q?: string
  modality?: Modality
  limit: number
  offset: number
  sort: { field: JobSortField; dir: 'asc' | 'desc' }
}

export interface JobsRepository {
  list(query: JobsQuery): Promise<Paginated<JobPosting>>
  get(id: string): Promise<JobPosting>
  update(id: string, patch: Partial<JobPostingInput>): Promise<JobPosting>
  remove(id: string): Promise<void>
  companies(): Promise<string[]>
}
