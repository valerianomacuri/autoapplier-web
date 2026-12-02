import { Check, Mail, Send } from 'lucide-react'
import { useRef, useState } from 'react'
import { useDeps } from '@/app/DepsProvider'
import { newIdempotencyKey } from '@/application/use-cases/sendEmail'
import type { EmailDraft, EmailRequest } from '@/domain/entities/Chat'
import { formatBytes, formatTime, isValidEmail, MAX_EMAIL_RECIPIENTS, totalBytes, validateEmailList } from '@/domain/rules'
import { Button } from '@/presentation/components/ui/Button'
import { ChipsInput } from '@/presentation/components/ui/ChipsInput'
import { Input } from '@/presentation/components/ui/Input'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { useToast } from '@/presentation/components/ui/Toast'
import { useDocuments } from '@/presentation/queries/useDocuments'
import { useCreateEmailDraft, useEmailCapabilities, useSendEmail } from '@/presentation/queries/useEmail'
import { SendEmailConfirmModal } from './SendEmailConfirmModal'

interface EmailComposerCardProps {
  draft: EmailDraft
  conversationId: string
  /** Id del mensaje del asistente que contiene el borrador. */
  messageId: string
  /** ISO del envío si ya se envió (artifacts.emailSent.at). */
  sentAt?: string
}

interface SendError {
  message: string
  retryable: boolean
}

function errorInfo(e: unknown): SendError {
  const message = e instanceof Error ? e.message : 'No se pudo enviar el email.'
  const retryable = typeof e === 'object' && e !== null && 'details' in e &&
    typeof e.details === 'object' && e.details !== null && 'retryable' in e.details && e.details.retryable === true
  return { message, retryable }
}

export function EmailComposerCard({ draft, conversationId, messageId, sentAt: initialSentAt }: EmailComposerCardProps) {
  const { auth } = useDeps()
  const toast = useToast()
  const caps = useEmailCapabilities()
  const docs = useDocuments()
  const createDraft = useCreateEmailDraft()
  const send = useSendEmail()

  const [to, setTo] = useState(draft.to)
  const [subject, setSubject] = useState(draft.subject)
  const [body, setBody] = useState(draft.body)
  const [attachmentIds, setAttachmentIds] = useState<string[]>([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [sendError, setSendError] = useState<SendError | null>(null)
  const [justSentAt, setJustSentAt] = useState<string | null>(null)
  // Idempotency-Key ligada al contenido: se regenera si cambia; se reutiliza en reintentos.
  const keyRef = useRef<{ signature: string; key: string } | null>(null)

  const sentAt = initialSentAt ?? justSentAt
  const sent = sentAt !== null && sentAt !== undefined
  const capabilities = caps.data
  const pdfs = (docs.data ?? []).filter((d) => d.mimeType === 'application/pdf' && d.status === 'ready')
  const selectedPdfs = pdfs.filter((d) => attachmentIds.includes(d.id))
  const maxBytes = (capabilities?.maxAttachmentMb ?? 0) * 1024 * 1024
  const attachmentsTooBig = capabilities?.supportsAttachments === true && totalBytes(selectedPdfs) > maxBytes
  const recipientsError = to.length > 0 ? validateEmailList(to) : null
  const valid = to.length > 0 && !recipientsError && subject.trim().length > 0 && body.trim().length > 0 && !attachmentsTooBig

  const request: EmailRequest = {
    to,
    subject: subject.trim(),
    body,
    ...(selectedPdfs.length > 0 && { attachmentDocumentIds: selectedPdfs.map((d) => d.id) }),
    conversationId,
    messageId,
  }
  const signature = JSON.stringify(request)

  const openDraft = async () => {
    // Abrir la pestaña en el mismo handler del click evita el bloqueo de popups.
    const w = window.open('about:blank', '_blank')
    if (w) w.opener = null
    try {
      const { viewUrl } = await createDraft.mutateAsync(request)
      if (w) w.location.href = viewUrl
      else window.open(viewUrl, '_blank', 'noopener')
    } catch (e) {
      w?.close()
      toast(e instanceof Error ? e.message : 'No se pudo crear el borrador.')
    }
  }

  const openConfirm = () => {
    setSendError(null)
    if (keyRef.current?.signature !== signature) keyRef.current = { signature, key: newIdempotencyKey() }
    setConfirmOpen(true)
  }

  const confirmSend = async () => {
    if (send.isPending) return
    let entry = keyRef.current
    if (entry?.signature !== signature) {
      entry = { signature, key: newIdempotencyKey() }
      keyRef.current = entry
    }
    setSendError(null)
    try {
      await send.mutateAsync({ request, idempotencyKey: entry.key })
      setJustSentAt(new Date().toISOString())
      setConfirmOpen(false)
      toast('Email enviado')
    } catch (e) {
      setSendError(errorInfo(e))
    }
  }

  const company = draft.jobPreview ? `${draft.jobPreview.position} · ${draft.jobPreview.company}` : null
  const readOnly = sent

  return (
    <section aria-label="Borrador de email" className="mt-4 space-y-3 rounded-xl bg-surface-2 p-4 text-sm">
      <header className="flex items-center justify-between gap-2">
        <h3 className="flex min-w-0 items-center gap-2 font-medium">
          <Mail aria-hidden className="size-4 shrink-0" />
          <span className="truncate">Email{company ? ` para: ${company}` : ''}</span>
        </h3>
        {sent && (
          <span className="flex shrink-0 items-center gap-1 text-success">
            <Check aria-hidden className="size-4" />
            Enviado {formatTime(sentAt)}
          </span>
        )}
      </header>

      <div className="space-y-1">
        <span className="block text-text-muted">Para</span>
        <ChipsInput
          value={to}
          onChange={setTo}
          label="Añadir destinatario"
          placeholder="correo@empresa.com"
          max={MAX_EMAIL_RECIPIENTS}
          validate={isValidEmail}
          disabled={readOnly}
        />
        {to.length === 0 && !readOnly && <p className="text-xs text-text-muted">Añade al menos un destinatario para enviar.</p>}
        {recipientsError && <p className="text-xs text-danger">{recipientsError}</p>}
      </div>

      <div className="space-y-1">
        <label htmlFor={`subject-${messageId}`} className="text-text-muted">
          Asunto
        </label>
        <Input id={`subject-${messageId}`} value={subject} maxLength={200} readOnly={readOnly} onChange={(e) => setSubject(e.target.value)} />
      </div>

      <div className="space-y-1">
        <label htmlFor={`body-${messageId}`} className="text-text-muted">
          Mensaje
        </label>
        <textarea
          id={`body-${messageId}`}
          value={body}
          maxLength={20000}
          readOnly={readOnly}
          onChange={(e) => setBody(e.target.value)}
          className="field-sizing-content max-h-96 min-h-32 w-full resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm leading-6"
        />
      </div>

      {!readOnly && caps.isLoading && <Skeleton className="h-9 w-full" />}
      {!readOnly && caps.isError && (
        <p className="text-xs text-text-muted">No se pudo consultar Gmail. Puedes copiar el texto manualmente.</p>
      )}

      {!readOnly && capabilities?.supportsAttachments && (
        <fieldset className="space-y-1">
          <legend className="text-text-muted">Adjuntar PDF</legend>
          {docs.isLoading ? (
            <Skeleton className="h-6 w-48" />
          ) : pdfs.length === 0 ? (
            <p className="text-xs text-text-muted">No tienes PDFs listos en Documentos.</p>
          ) : (
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {pdfs.map((d) => (
                <label key={d.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={attachmentIds.includes(d.id)}
                    onChange={(e) =>
                      setAttachmentIds((ids) => (e.target.checked ? [...ids, d.id] : ids.filter((id) => id !== d.id)))
                    }
                  />
                  {d.filename} ({formatBytes(d.sizeBytes)})
                </label>
              ))}
            </div>
          )}
          {attachmentsTooBig && (
            <p className="text-xs text-danger">
              Los adjuntos ({formatBytes(totalBytes(selectedPdfs))}) superan el máximo de {capabilities.maxAttachmentMb} MB.
            </p>
          )}
        </fieldset>
      )}

      {!readOnly &&
        (capabilities && !capabilities.gmailConnected ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface p-3">
            <span>Conecta tu Gmail para enviar</span>
            <Button variant="secondary" onClick={() => (window.location.href = auth.googleLoginUrl())}>
              Conectar
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="secondary"
              onClick={openDraft}
              disabled={!valid || createDraft.isPending || capabilities?.canCreateDraft === false}
            >
              Abrir borrador en Gmail
            </Button>
            <Button onClick={openConfirm} disabled={!valid || send.isPending || capabilities?.canSend === false}>
              Enviar
              <Send aria-hidden className="size-4" />
            </Button>
          </div>
        ))}

      <SendEmailConfirmModal
        open={confirmOpen}
        to={to}
        subject={subject}
        attachments={selectedPdfs.map((d) => d.filename)}
        busy={send.isPending}
        error={sendError}
        onConfirm={confirmSend}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  )
}
