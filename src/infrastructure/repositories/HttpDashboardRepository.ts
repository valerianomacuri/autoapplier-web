import type { DashboardRepository } from '@/application/ports/DashboardRepository'
import type { DashboardSummary, SeriesPoint } from '@/domain/entities/Dashboard'
import type { HttpClient } from '../http/httpClient'

export function createDashboardRepository(http: HttpClient): DashboardRepository {
  return {
    summary: (tz) => http.request<DashboardSummary>(`/dashboard/summary?${new URLSearchParams({ tz })}`),
    series: ({ metric, granularity, range }, tz) =>
      http.request<SeriesPoint[]>(
        `/dashboard/series?${new URLSearchParams({ metric, granularity, range: String(range), tz })}`,
      ),
  }
}
