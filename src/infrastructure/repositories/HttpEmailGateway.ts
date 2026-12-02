import type { EmailGateway } from '@/application/ports/EmailGateway'
import type { EmailCapabilities, EmailDraftResult, EmailSendResult } from '@/domain/entities/Chat'
import type { HttpClient } from '../http/httpClient'

export function createEmailGateway(http: HttpClient): EmailGateway {
  return {
    capabilities: () => http.request<EmailCapabilities>('/email/capabilities'),
    createDraft: (request) => http.request<EmailDraftResult>('/email/drafts', { method: 'POST', body: request }),
    send: (request, idempotencyKey) =>
      http.request<EmailSendResult>('/email/send', {
        method: 'POST',
        body: request,
        extraHeaders: { 'Idempotency-Key': idempotencyKey },
      }),
  }
}
