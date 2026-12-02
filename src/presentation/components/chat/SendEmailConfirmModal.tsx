import { Button } from '@/presentation/components/ui/Button'
import { Modal } from '@/presentation/components/ui/Modal'

interface SendEmailConfirmModalProps {
  open: boolean
  to: string[]
  subject: string
  attachments: string[]
  busy: boolean
  /** Mensaje del último intento fallido; si `retryable`, el botón pasa a "Reintentar" (misma Idempotency-Key). */
  error: { message: string; retryable: boolean; needsGmail?: boolean } | null
  onReconnect?: () => void
  onConfirm: () => void
  onCancel: () => void
}

export function SendEmailConfirmModal({ open, to, subject, attachments, busy, error, onReconnect, onConfirm, onCancel }: SendEmailConfirmModalProps) {
  const title = `¿Enviar este email a ${to.length} destinatario${to.length === 1 ? '' : 's'}?`
  return (
    <Modal open={open} title={title} onClose={busy ? () => {} : onCancel}>
      <dl className="mb-4 space-y-2 text-sm">
        <div>
          <dt className="text-text-muted">Para</dt>
          <dd className="break-words">{to.join(', ')}</dd>
        </div>
        <div>
          <dt className="text-text-muted">Asunto</dt>
          <dd className="break-words">{subject}</dd>
        </div>
        <div>
          <dt className="text-text-muted">Adjuntos</dt>
          <dd>{attachments.length > 0 ? attachments.join(', ') : 'Ninguno'}</dd>
        </div>
      </dl>
      {error && (
        <p role="alert" className="mb-3 text-sm text-danger">
          {error.message}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          Cancelar
        </Button>
        {error?.needsGmail && onReconnect && <Button onClick={onReconnect}>Reconectar Gmail</Button>}
        {(!error || error.retryable) && (
          <Button onClick={onConfirm} disabled={busy}>
            {busy ? 'Enviando…' : error ? 'Reintentar' : 'Enviar'}
          </Button>
        )}
      </div>
    </Modal>
  )
}
