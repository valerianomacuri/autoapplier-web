import { format } from 'date-fns'
import type { AdminUser } from '@/domain/entities/AdminUser'
import type { Role } from '@/domain/enums'
import { roleLabels } from '@/domain/labels'
import { Select } from '@/presentation/components/ui/Select'
import { Switch } from '@/presentation/components/ui/Switch'
import { Table, TBody, Td, Th, THead, Tr } from '@/presentation/components/ui/Table'

interface AdminUsersTableProps {
  users: AdminUser[]
  pendingId: string | null
  onChange: (id: string, patch: { role?: Role; isActive?: boolean }) => void
}

export function AdminUsersTable({ users, pendingId, onChange }: AdminUsersTableProps) {
  return (
    <Table>
      <THead>
        <tr>
          <Th>Usuario</Th>
          <Th className="hidden md:table-cell">Email</Th>
          <Th>Rol</Th>
          <Th>Activo</Th>
          <Th className="hidden sm:table-cell">Alta</Th>
        </tr>
      </THead>
      <TBody>
        {users.map((u) => {
          const busy = pendingId === u.id
          return (
            <Tr key={u.id}>
              <Td>
                <div className="flex min-w-0 items-center gap-2">
                  {u.avatarUrl ? (
                    <img src={u.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-8 shrink-0 rounded-full" />
                  ) : (
                    <span
                      aria-hidden
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs uppercase"
                    >
                      {u.name.charAt(0)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="truncate">{u.name}</div>
                    <div className="truncate text-xs text-text-muted md:hidden">{u.email}</div>
                  </div>
                </div>
              </Td>
              <Td className="hidden md:table-cell">{u.email}</Td>
              <Td>
                <Select
                  aria-label={`Rol de ${u.name}`}
                  value={u.role}
                  disabled={busy}
                  onChange={(e) => onChange(u.id, { role: e.target.value as Role })}
                  className="min-w-28"
                >
                  {(Object.keys(roleLabels) as Role[]).map((r) => (
                    <option key={r} value={r}>
                      {roleLabels[r]}
                    </option>
                  ))}
                </Select>
              </Td>
              <Td>
                <Switch
                  label={`${u.isActive ? 'Desactivar' : 'Activar'} a ${u.name}`}
                  checked={u.isActive}
                  disabled={busy}
                  onChange={(isActive) => onChange(u.id, { isActive })}
                />
              </Td>
              <Td className="hidden whitespace-nowrap sm:table-cell">{format(new Date(u.createdAt), 'dd/MM/yyyy')}</Td>
            </Tr>
          )
        })}
      </TBody>
    </Table>
  )
}
