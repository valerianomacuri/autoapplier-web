import { ChevronDown, LogOut, Mail } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useDeps } from '@/app/DepsProvider'
import { roleLabels } from '@/domain/labels'
import { useAuth } from '@/presentation/hooks/useAuth'
import { useToast } from '@/presentation/components/ui/Toast'

export function UserMenu() {
  const { auth } = useDeps()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const items = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
    items()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const list = items()
        if (list.length === 0) return
        const i = list.indexOf(document.activeElement as HTMLElement)
        const next = e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length
        list[next].focus()
      }
    }
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  if (!user) return null

  const onLogout = async () => {
    setOpen(false)
    try {
      await logout()
    } catch {
      toast('No se pudo cerrar la sesión en el servidor; se cerró localmente.')
    }
    navigate('/login', { replace: true })
  }

  return (
    <div ref={rootRef} className="relative p-2">
      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute inset-x-2 bottom-full mb-1 rounded-xl border border-border bg-surface p-1 shadow-lg"
        >
          <div className="px-3 py-2">
            <div className="truncate text-sm">{user.email}</div>
            <div className="text-xs text-text-muted">{roleLabels[user.role]}</div>
          </div>
          {!user.gmailConnected && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                window.location.href = auth.googleLoginUrl()
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Mail aria-hidden className="size-4" />
              <span className="flex-1">Reconectar Gmail</span>
              <span aria-label="Gmail desconectado" className="size-2 rounded-full bg-danger" />
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <LogOut aria-hidden className="size-4" />
            Cerrar sesión
          </button>
        </div>
      )}
      <button
        ref={triggerRef}
        type="button"
        aria-label="Menú de usuario"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-8 rounded-full" />
        ) : (
          <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-surface-2 text-xs uppercase">
            {user.name.charAt(0)}
          </span>
        )}
        <span className="flex-1 truncate">{user.name}</span>
        {!user.gmailConnected && <span aria-hidden className="size-2 rounded-full bg-danger" />}
        <ChevronDown aria-hidden className="size-4 text-text-muted" />
      </button>
    </div>
  )
}
