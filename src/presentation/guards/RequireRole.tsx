import { ShieldAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Role } from '@/domain/enums'
import { PagePlaceholder } from '@/presentation/components/PagePlaceholder'
import { useAuth } from '@/presentation/hooks/useAuth'

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth()
  if (user?.role !== role) {
    return <PagePlaceholder icon={ShieldAlert} title="No tienes permiso para ver esta sección." />
  }
  return <>{children}</>
}
