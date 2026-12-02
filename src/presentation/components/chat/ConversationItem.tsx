import { Ellipsis, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { NavLink, useMatch, useNavigate } from 'react-router'
import type { Conversation } from '@/domain/entities/Chat'
import { ConfirmDialog } from '@/presentation/components/ui/ConfirmDialog'
import { useToast } from '@/presentation/components/ui/Toast'
import { useDeleteConversation, useRenameConversation } from '@/presentation/queries/useConversations'

interface ConversationItemProps {
  conversation: Conversation
  onNavigate: () => void
}

export const DEFAULT_TITLE = 'Nuevo chat'

export function ConversationItem({ conversation, onNavigate }: ConversationItemProps) {
  const { id } = conversation
  const title = conversation.title?.trim() || DEFAULT_TITLE
  const navigate = useNavigate()
  const toast = useToast()
  const active = useMatch(`/c/${id}`) !== null
  const rename = useRenameConversation()
  const remove = useDeleteConversation()

  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [menuOpen])

  const commitRename = async () => {
    const next = draft.trim()
    setEditing(false)
    if (!next || next === title) return
    try {
      await rename.mutateAsync({ id, title: next })
    } catch (e) {
      toast(e instanceof Error ? e.message : 'No se pudo renombrar la conversación.')
    }
  }

  const onEditKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') void commitRename()
    if (e.key === 'Escape') setEditing(false)
  }

  const confirmDelete = async () => {
    try {
      await remove.mutateAsync(id)
      setConfirmOpen(false)
      toast('Conversación eliminada')
      if (active) navigate('/', { replace: true })
    } catch (e) {
      setConfirmOpen(false)
      toast(e instanceof Error ? e.message : 'No se pudo eliminar la conversación.')
    }
  }

  if (editing) {
    return (
      <input
        autoFocus
        aria-label="Nuevo nombre de la conversación"
        value={draft}
        maxLength={120}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onEditKey}
        onBlur={() => void commitRename()}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text"
      />
    )
  }

  return (
    <div ref={rootRef} className="group relative">
      <NavLink
        to={`/c/${id}`}
        onClick={onNavigate}
        className={`block truncate rounded-lg py-2 pr-9 pl-3 transition hover:bg-surface-2 ${active ? 'bg-surface-2' : ''}`}
      >
        {title}
      </NavLink>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Opciones de ${title}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls={menuOpen ? menuId : undefined}
        onClick={() => setMenuOpen((o) => !o)}
        className={`absolute top-1/2 right-1 -translate-y-1/2 rounded-md p-1 text-text-muted transition hover:text-text focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100 ${menuOpen ? 'md:opacity-100' : ''}`}
      >
        <Ellipsis aria-hidden className="size-4" />
      </button>
      {menuOpen && (
        <div
          id={menuId}
          role="menu"
          className="absolute top-full right-1 z-10 mt-1 w-40 rounded-xl border border-border bg-surface p-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false)
              setDraft(title)
              setEditing(true)
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition hover:bg-surface-2"
          >
            <Pencil aria-hidden className="size-4" />
            Renombrar
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false)
              setConfirmOpen(true)
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-danger transition hover:bg-surface-2"
          >
            <Trash2 aria-hidden className="size-4" />
            Eliminar
          </button>
        </div>
      )}
      <ConfirmDialog
        open={confirmOpen}
        title="Eliminar conversación"
        message={`¿Eliminar "${title}"? Esta acción no se puede deshacer.`}
        busy={remove.isPending}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
