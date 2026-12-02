import type { JobsQuery } from '@/application/ports/JobsRepository'
import type { InterviewsQuery } from '@/application/ports/InterviewsRepository'

export const keys = {
  jobs: {
    all: ['jobs'] as const,
    list: (q: JobsQuery) => ['jobs', 'list', q] as const,
    companies: ['jobs', 'companies'] as const,
  },
  applications: {
    all: ['applications'] as const,
    days: (from: string) => ['applications', 'days', from] as const,
  },
  interviews: {
    all: ['interviews'] as const,
    list: (q: InterviewsQuery) => ['interviews', 'list', q] as const,
  },
}
