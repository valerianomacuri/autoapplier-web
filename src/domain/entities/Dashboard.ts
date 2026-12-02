import type { InterviewType } from '../enums'

export interface NextInterview {
  id: string
  companyName: string
  type: InterviewType
  scheduledAt: string
}

export interface DashboardSummary {
  applications: {
    total: number
    today: number
    last7d: number
    last30d: number
    last90d: number
    thisWeek: number
    thisMonth: number
    avgPerDay7d: number
    avgPerDay30d: number
  }
  interviews: {
    total: number
    thisWeek: number
    last7d: number
    last30d: number
    upcomingCount: number
    next: NextInterview | null
    byType: Record<InterviewType, number>
  }
}

export type SeriesMetric = 'applications' | 'interviews'
export type SeriesGranularity = 'day' | 'week' | 'month'
export type SeriesRange = 7 | 30 | 90 | 180 | 365

export interface SeriesPoint {
  bucket: string
  value: number
}

export interface SeriesQuery {
  metric: SeriesMetric
  granularity: SeriesGranularity
  range: SeriesRange
}
