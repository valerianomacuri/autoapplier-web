import type { EmailGateway } from '../ports/EmailGateway'
import type { EmailRequest, EmailSendResult } from '@/domain/entities/Chat'

/** Genera una Idempotency-Key nueva (UUID v4). */
export function newIdempotencyKey(): string {
  return crypto.randomUUID()
}

/** Envía el email con la key dada; reutilizar la misma key en reintentos evita envíos dobles. */
export function sendEmail(email: EmailGateway, request: EmailRequest, idempotencyKey: string): Promise<EmailSendResult> {
  return email.send(request, idempotencyKey)
}
