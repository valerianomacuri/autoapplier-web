import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeps } from '@/app/DepsProvider'
import type { AdminUserPatch } from '@/domain/entities/AdminUser'
import { keys } from './keys'

const PAGE_SIZE = 100

export function useAdminUsers() {
  const { admin } = useDeps()
  return useQuery({ queryKey: keys.admin.users, queryFn: () => admin.listUsers(PAGE_SIZE, 0) })
}

export function useUpdateAdminUser() {
  const { admin } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: AdminUserPatch }) => admin.updateUser(id, patch),
    // Siempre se refresca: si falla (p. ej. LAST_ADMIN) el control vuelve al valor real del servidor.
    onSettled: () => qc.invalidateQueries({ queryKey: keys.admin.all }),
  })
}
