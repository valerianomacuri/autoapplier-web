import type { EmailCapabilities, EmailDraftResult, EmailRequest, EmailSendResult } from '@/domain/entities/Chat'

export interface EmailGateway {
  capabilities(): Promise<EmailCapabilities>
  createDraft(request: EmailRequest): Promise<EmailDraftResult>
  send(request: EmailRequest, idempotencyKey: string): Promise<EmailSendResult>
}
