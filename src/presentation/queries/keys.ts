import type { JobsQuery } from '@/application/ports/JobsRepository'
import type { InterviewsQuery } from '@/application/ports/InterviewsRepository'
import type { SeriesQuery } from '@/domain/entities/Dashboard'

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
  documents: {
    all: ['documents'] as const,
    list: ['documents', 'list'] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    summary: (tz: string) => ['dashboard', 'summary', tz] as const,
    series: (q: SeriesQuery, tz: string) => ['dashboard', 'series', q, tz] as const,
  },
  conversations: {
    all: ['conversations'] as const,
    list: ['conversations', 'list'] as const,
    history: (id: string) => ['conversations', 'history', id] as const,
  },
  admin: {
    all: ['admin'] as const,
    users: ['admin', 'users'] as const,
  },
  email: {
    capabilities: ['email', 'capabilities'] as const,
  },
}
