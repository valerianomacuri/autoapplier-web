import { MessageSquare, PanelLeftClose, SquarePen } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { UserMenu } from '@/presentation/components/UserMenu'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { useAuth } from '@/presentation/hooks/useAuth'
import { navItems } from './navItems'

interface SidebarProps {
  onCollapse: () => void
  onNavigate: () => void
}

export function Sidebar({ onCollapse, onNavigate }: SidebarProps) {
  const { user } = useAuth()
  return (
    <div className="flex h-full w-[260px] flex-col bg-sidebar text-sm text-text">
      <div className="flex items-center justify-between p-2">
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Cerrar barra lateral"
          className="rounded-lg p-2 text-text-muted transition hover:bg-surface-2"
        >
          <PanelLeftClose className="size-5" />
        </button>
        <Link
          to="/"
          onClick={onNavigate}
          aria-label="Nuevo chat"
          className="rounded-lg p-2 text-text-muted transition hover:bg-surface-2"
        >
          <SquarePen className="size-5" />
        </Link>
      </div>

      <nav aria-label="Módulos" className="flex flex-col gap-0.5 px-2">
        {navItems.filter((i) => !i.adminOnly || user?.role === 'admin').map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-surface-2 ${isActive ? 'bg-surface-2' : ''}`
            }
          >
            <Icon aria-hidden className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 px-5 text-xs font-medium text-text-muted">Chats</div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2">
        <EmptyState icon={MessageSquare} title="Aún no tienes conversaciones." />
      </div>

      <UserMenu />
    </div>
  )
}
