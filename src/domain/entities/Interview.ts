import type { InterviewType } from '../enums'

export interface Interview {
  id: string
  companyName: string
  jobPostingId: string | null
  scheduledAt: string
  type: InterviewType
  jobUrl: string | null
  status: 'upcoming' | 'past'
  createdAt: string
  updatedAt: string
}

export interface InterviewInput {
  companyName: string
  jobPostingId?: string | null
  scheduledAt: string
  type: InterviewType
  jobUrl?: string | null
}
