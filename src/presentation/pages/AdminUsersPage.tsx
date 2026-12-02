import { Users } from 'lucide-react'
import { errorMessage } from '@/domain/apiErrorMessages'
import { AdminUsersTable } from '@/presentation/components/admin/AdminUsersTable'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { useToast } from '@/presentation/components/ui/Toast'
import { useAdminUsers, useUpdateAdminUser } from '@/presentation/queries/useAdminUsers'

export function AdminUsersPage() {
  const toast = useToast()
  const { data, isLoading, isError, error, refetch } = useAdminUsers()
  const update = useUpdateAdminUser()

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 p-4">
      {isError ? (
        <ErrorBanner error={error} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Cargando usuarios">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState icon={Users} title="No hay usuarios registrados." />
      ) : (
        <AdminUsersTable
          users={data.items}
          pendingId={update.isPending ? (update.variables?.id ?? null) : null}
          onChange={(id, patch) =>
            update.mutate(
              { id, patch },
              { onSuccess: () => toast('Usuario actualizado'), onError: (e) => toast(errorMessage(e)) },
            )
          }
        />
      )}
    </div>
  )
}
