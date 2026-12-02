import { useQuery } from '@tanstack/react-query'
import { useDeps } from '@/app/DepsProvider'
import type { SeriesQuery } from '@/domain/entities/Dashboard'
import { keys } from './keys'

const tz = Intl.DateTimeFormat().resolvedOptions().timeZone

export function useDashboardSummary() {
  const { dashboard } = useDeps()
  return useQuery({
    queryKey: keys.dashboard.summary(tz),
    queryFn: () => dashboard.summary(tz),
    refetchOnWindowFocus: true,
  })
}

export function useDashboardSeries(query: SeriesQuery) {
  const { dashboard } = useDeps()
  return useQuery({
    queryKey: keys.dashboard.series(query, tz),
    queryFn: () => dashboard.series(query, tz),
    refetchOnWindowFocus: true,
  })
}
