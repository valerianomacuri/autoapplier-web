import { subDays } from 'date-fns'
import { TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { toDayString, todayString } from '@/domain/rules'
import { AddDayForm } from '@/presentation/components/applications/AddDayForm'
import { DaysTable } from '@/presentation/components/applications/DaysTable'
import { TodayCounter } from '@/presentation/components/applications/TodayCounter'
import { Button } from '@/presentation/components/ui/Button'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { useApplicationDays } from '@/presentation/queries/useApplications'

const WINDOW_DAYS = 90

export function ApplicationsPage() {
  const [windows, setWindows] = useState(1)
  const from = toDayString(subDays(new Date(), WINDOW_DAYS * windows))
  const { data, isLoading, isError, error, refetch, isFetching } = useApplicationDays(from)

  const today = data?.find((d) => d.day === todayString())

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4">
      <section className="space-y-4 rounded-xl bg-surface-2 p-5">
        <TodayCounter count={today?.count ?? 0} />
        <AddDayForm />
      </section>

      {isError ? (
        <ErrorBanner error={error} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Cargando aplicaciones">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <EmptyState icon={TrendingUp} title="Aún no registras aplicaciones. Usa +1 cada vez que apliques a una posición." />
      ) : (
        <>
          <DaysTable days={data} />
          <div className="flex justify-center">
            <Button variant="secondary" disabled={isFetching} onClick={() => setWindows((w) => w + 1)}>
              Cargar más
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
