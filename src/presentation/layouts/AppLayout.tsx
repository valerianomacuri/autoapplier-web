import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Outlet, useLocation, useMatch } from 'react-router'
import { useMediaQuery } from '@/presentation/hooks/useMediaQuery'
import { useConversations } from '@/presentation/queries/useConversations'
import { navItems } from './navItems'
import { Sidebar } from './Sidebar'

function titleFor(pathname: string, conversationTitle?: string | null): string {
  if (pathname.startsWith('/c/')) return conversationTitle?.trim() || 'Nuevo chat'
  return navItems.find((i) => i.to === pathname)?.label ?? 'Auto-Applier'
}

export function AppLayout() {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  // Desktop: abierto/colapsado. Móvil: drawer cerrado por defecto. Estado solo en memoria.
  const [desktopOpen, setDesktopOpen] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { pathname } = useLocation()
  const conversationId = useMatch('/c/:conversationId')?.params.conversationId
  const { data: conversations } = useConversations()
  const conversationTitle = conversations?.find((c) => c.id === conversationId)?.title

  const sidebarVisible = isDesktop ? desktopOpen : drawerOpen
  const closeSidebar = () => (isDesktop ? setDesktopOpen(false) : setDrawerOpen(false))
  const openSidebar = () => (isDesktop ? setDesktopOpen(true) : setDrawerOpen(true))

  return (
    <div className="flex h-full bg-surface text-text">
      {isDesktop ? (
        sidebarVisible && (
          <aside className="shrink-0">
            <Sidebar onCollapse={closeSidebar} onNavigate={() => {}} />
          </aside>
        )
      ) : (
        sidebarVisible && (
          <>
            <div className="fixed inset-0 z-40 bg-black/50" onClick={closeSidebar} aria-hidden />
            <aside className="fixed inset-y-0 left-0 z-50 shadow-lg">
              <Sidebar onCollapse={closeSidebar} onNavigate={closeSidebar} />
            </aside>
          </>
        )
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center gap-2 px-3">
          {!sidebarVisible && (
            <button
              type="button"
              onClick={openSidebar}
              aria-label="Abrir barra lateral"
              className="rounded-lg p-2 text-text-muted transition hover:bg-surface-2"
            >
              <Menu className="size-5" />
            </button>
          )}
          <h1 className="truncate text-base font-medium">{titleFor(pathname, conversationTitle)}</h1>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
