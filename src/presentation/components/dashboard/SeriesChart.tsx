import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { BarChart3 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { SeriesGranularity, SeriesMetric, SeriesRange } from '@/domain/entities/Dashboard'
import { adjustRange, allowedRanges, parseDay } from '@/domain/rules'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { Tabs } from '@/presentation/components/ui/Tabs'
import { useDashboardSeries } from '@/presentation/queries/useDashboard'

const granularityTabs: { value: SeriesGranularity; label: string }[] = [
  { value: 'day', label: 'Día' },
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes' },
]

const rangeLabel = (r: SeriesRange) => `${r} días`

function formatBucket(bucket: string, granularity: SeriesGranularity): string {
  const date = parseDay(bucket)
  return granularity === 'month' ? format(date, 'MMM yy', { locale: es }) : format(date, 'd MMM', { locale: es })
}

interface SeriesChartProps {
  title: string
  metric: SeriesMetric
  unit: string
  ctaTo: string
  ctaLabel: string
}

export function SeriesChart({ title, metric, unit, ctaTo, ctaLabel }: SeriesChartProps) {
  const [granularity, setGranularity] = useState<SeriesGranularity>('day')
  const [range, setRange] = useState<SeriesRange>(30)
  const { data, isLoading, isError, error, refetch } = useDashboardSeries({ metric, granularity, range })
  const ranges = allowedRanges(granularity)

  const onGranularity = (g: SeriesGranularity) => {
    setGranularity(g)
    setRange((r) => adjustRange(g, r))
  }

  const empty = !!data && data.every((p) => p.value === 0)

  return (
    <section className="min-w-0 space-y-3 rounded-xl bg-surface-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-medium">{title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Tabs tabs={granularityTabs} value={granularity} onChange={onGranularity} />
          <Tabs
            tabs={([7, 30, 90, 180, 365] as SeriesRange[])
              .filter((r) => ranges.includes(r))
              .map((r) => ({ value: String(r), label: rangeLabel(r) }))}
            value={String(range)}
            onChange={(v) => setRange(Number(v) as SeriesRange)}
          />
        </div>
      </div>

      {isError ? (
        <ErrorBanner error={error} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <Skeleton className="h-56 bg-surface" />
      ) : empty ? (
        <EmptyState
          icon={BarChart3}
          title="Aún no hay datos"
          action={
            <Link to={ctaTo} className="text-sm underline hover:text-text-muted">
              {ctaLabel}
            </Link>
          }
        />
      ) : (
        <div className="h-56" role="img" aria-label={`Gráfico de ${title.toLowerCase()}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid vertical={false} stroke="var(--color-border)" />
              <XAxis
                dataKey="bucket"
                tickFormatter={(b: string) => formatBucket(b, granularity)}
                tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--color-border)', opacity: 0.4 }}
                contentStyle={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 12,
                  color: 'var(--color-text)',
                }}
                labelFormatter={(b) => formatBucket(String(b), granularity)}
                formatter={(v) => [String(v), unit]}
              />
              <Bar dataKey="value" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
