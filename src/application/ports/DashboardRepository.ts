import type { DashboardSummary, SeriesPoint, SeriesQuery } from '@/domain/entities/Dashboard'

export interface DashboardRepository {
  summary(tz: string): Promise<DashboardSummary>
  series(query: SeriesQuery, tz: string): Promise<SeriesPoint[]>
}
