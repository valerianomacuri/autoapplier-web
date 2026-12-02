import { MessageSquare } from 'lucide-react'
import { groupConversations } from '@/domain/rules'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { useConversations } from '@/presentation/queries/useConversations'
import { ConversationItem } from './ConversationItem'

/** Conversaciones agrupadas por Hoy / Ayer / 7 días / 30 días / Anteriores. */
export function ConversationList({ onNavigate }: { onNavigate: () => void }) {
  const { data, isLoading, isError, error, refetch } = useConversations()

  if (isLoading) {
    return (
      <div className="space-y-2 px-1 py-2" aria-busy="true" aria-label="Cargando conversaciones">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-3/4" />
      </div>
    )
  }
  if (isError) return <ErrorBanner error={error} onRetry={() => void refetch()} />
  if (!data || data.length === 0) return <EmptyState icon={MessageSquare} title="Aún no tienes conversaciones." />

  return (
    <div className="space-y-4 pb-2">
      {groupConversations(data).map(({ group, items }) => (
        <section key={group} aria-label={group}>
          <h3 className="px-3 pb-1 text-xs font-medium text-text-muted">{group}</h3>
          <div className="flex flex-col gap-0.5">
            {items.map((c) => (
              <ConversationItem key={c.id} conversation={c} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
