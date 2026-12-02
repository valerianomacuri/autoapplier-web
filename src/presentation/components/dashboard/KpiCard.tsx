import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Skeleton } from '@/presentation/components/ui/Skeleton'

interface KpiCardProps {
  title: string
  value?: ReactNode
  subtitle?: ReactNode
  to?: string
  toLabel?: string
  action?: ReactNode
  loading?: boolean
}

export function KpiCard({ title, value, subtitle, to, toLabel, action, loading }: KpiCardProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-surface-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[13px] text-text-muted">{title}</p>
        {action}
      </div>
      {loading ? (
        <div aria-busy="true" aria-label={`Cargando ${title}`} className="space-y-2">
          <Skeleton className="h-8 w-16 bg-surface" />
          <Skeleton className="h-4 w-24 bg-surface" />
        </div>
      ) : (
        <>
          <div className="text-2xl font-semibold">{value}</div>
          {subtitle && <p className="text-sm text-text-muted">{subtitle}</p>}
          {to && (
            <Link to={to} className="text-sm text-text-muted underline hover:text-text">
              {toLabel ?? 'Ver'}
            </Link>
          )}
        </>
      )}
    </div>
  )
}
