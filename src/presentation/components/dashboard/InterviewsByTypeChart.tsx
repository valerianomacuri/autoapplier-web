import { BarChart3 } from 'lucide-react'
import { Link } from 'react-router'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InterviewType } from '@/domain/enums'
import { interviewTypeLabels } from '@/domain/labels'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { useDashboardSummary } from '@/presentation/queries/useDashboard'

export function InterviewsByTypeChart() {
  const { data, isLoading, isError, error, refetch } = useDashboardSummary()

  const rows = data
    ? (Object.keys(interviewTypeLabels) as InterviewType[])
        .map((t) => ({ type: t, label: interviewTypeLabels[t], value: data.interviews.byType[t] ?? 0 }))
        .sort((a, b) => b.value - a.value)
    : []
  const empty = !!data && rows.every((r) => r.value === 0)

  return (
    <section className="min-w-0 space-y-3 rounded-xl bg-surface-2 p-4">
      <h2 className="text-base font-medium">Entrevistas por tipo</h2>
      {isError ? (
        <ErrorBanner error={error} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <Skeleton className="h-64 bg-surface" />
      ) : empty ? (
        <EmptyState
          icon={BarChart3}
          title="Aún no hay datos"
          action={
            <Link to="/interviews" className="text-sm underline hover:text-text-muted">
              Registrar una entrevista
            </Link>
          }
        />
      ) : (
        <div className="h-64" role="img" aria-label="Gráfico de entrevistas por tipo">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid horizontal={false} stroke="var(--color-border)" />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={110}
                interval={0}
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
                formatter={(v) => [String(v), 'Entrevistas']}
              />
              <Bar dataKey="value" fill="var(--color-accent)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
