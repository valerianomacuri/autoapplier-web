import { format, formatDistanceToNowStrict } from 'date-fns'
import { es } from 'date-fns/locale'
import { useState } from 'react'
import type { DashboardSummary } from '@/domain/entities/Dashboard'
import { interviewTypeLabels } from '@/domain/labels'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Tabs } from '@/presentation/components/ui/Tabs'
import { useDashboardSummary } from '@/presentation/queries/useDashboard'
import { KpiCard } from './KpiCard'

type Window = '7' | '30' | '90'

const windowTabs: { value: Window; label: string }[] = [
  { value: '7', label: '7 d' },
  { value: '30', label: '30 d' },
  { value: '90', label: '90 d' },
]

const nf = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 })

function recent(a: DashboardSummary['applications'], w: Window): number {
  return w === '7' ? a.last7d : w === '30' ? a.last30d : a.last90d
}

export function KpiGrid() {
  const { data, isLoading, isError, error, refetch } = useDashboardSummary()
  const [win, setWin] = useState<Window>('7')

  if (isError) return <ErrorBanner error={error} onRetry={() => void refetch()} />

  const loading = isLoading || !data
  const a = data?.applications
  const i = data?.interviews
  const next = i?.next

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <KpiCard loading={loading} title="Aplicaciones totales" value={a && nf.format(a.total)} />
      <KpiCard
        loading={loading}
        title="Aplicaciones recientes"
        value={a && nf.format(recent(a, win))}
        subtitle={a && `esta semana: ${a.thisWeek} · este mes: ${a.thisMonth}`}
        action={<Tabs tabs={windowTabs} value={win} onChange={setWin} />}
      />
      <KpiCard
        loading={loading}
        title="Aplicaciones hoy"
        value={a && nf.format(a.today)}
        to="/applications"
        toLabel="Ir a Aplicaciones"
      />
      <KpiCard
        loading={loading}
        title="Promedio por día (7 d)"
        value={a && nf.format(a.avgPerDay7d)}
        subtitle={a && `30 d: ${nf.format(a.avgPerDay30d)}`}
      />
      <KpiCard loading={loading} title="Entrevistas esta semana" value={i && nf.format(i.thisWeek)} />
      <KpiCard
        loading={loading}
        title="Entrevistas totales"
        value={i && nf.format(i.total)}
        subtitle={i && `últimos 7 d: ${i.last7d} · 30 d: ${i.last30d}`}
      />
      <KpiCard
        loading={loading}
        title="Próximas entrevistas"
        value={i && nf.format(i.upcomingCount)}
        to="/interviews"
        toLabel="Ir a Entrevistas"
      />
      <KpiCard
        loading={loading}
        title="Siguiente entrevista"
        value={next ? <span className="block truncate text-base">{next.companyName}</span> : <span className="text-base">Sin entrevistas próximas</span>}
        subtitle={
          next &&
          `${interviewTypeLabels[next.type]} · ${format(new Date(next.scheduledAt), "EEE d MMM HH:mm", { locale: es })} · ${formatDistanceToNowStrict(new Date(next.scheduledAt), { addSuffix: true, locale: es })}`
        }
      />
    </div>
  )
}
