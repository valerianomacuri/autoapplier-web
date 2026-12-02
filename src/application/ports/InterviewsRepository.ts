import type { InterviewType } from '@/domain/enums'
import type { Interview, InterviewInput } from '@/domain/entities/Interview'

export interface InterviewsQuery {
  status: 'upcoming' | 'past' | 'all'
  type?: InterviewType
}

export interface InterviewsRepository {
  list(query: InterviewsQuery): Promise<Interview[]>
  create(input: InterviewInput): Promise<Interview>
  update(id: string, patch: Partial<InterviewInput>): Promise<Interview>
  remove(id: string): Promise<void>
}
