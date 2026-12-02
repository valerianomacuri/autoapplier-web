import type { JobPostingInput } from './JobPosting'

export interface Conversation {
  id: string
  title: string | null
  createdAt: string
  updatedAt: string
}

export interface EmailDraft {
  to: string[]
  subject: string
  body: string
  jobPreview: { company: string; position: string } | null
}

export interface InterviewAnswer {
  question: string
  answer: string
}

export interface Interrupt {
  id: string
  type: 'confirm_save_job'
  payload: { job: JobPostingInput; duplicateOf: string | null }
}

export interface MessageArtifacts {
  emailDraft?: EmailDraft
  emailSent?: { at: string; gmailMessageId: string }
  interviewAnswers?: InterviewAnswer[]
  savedJobId?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  artifacts?: MessageArtifacts
}

export interface ChatHistory {
  messages: ChatMessage[]
  pendingInterrupt: Interrupt | null
}

export type ChatStep =
  | 'guardrails'
  | 'routing'
  | 'extracting_job'
  | 'retrieving'
  | 'drafting_email'
  | 'answering'
  | 'validating'
  | 'saving'

/** Eventos SSE tipados (api-contract.md §Protocolo SSE). */
export type ChatStreamEvent =
  | { type: 'run_started'; data: { runId: string; conversationId: string } }
  | { type: 'status'; data: { step: ChatStep; label: string } }
  | { type: 'token'; data: { messageId: string; delta: string } }
  | { type: 'email_draft'; data: EmailDraft }
  | { type: 'interview_answers'; data: InterviewAnswer[] }
  | { type: 'interrupt'; data: Interrupt }
  | { type: 'job_saved'; data: { jobId: string } }
  | { type: 'error'; data: { code: string; message: string; retryable: boolean } }
  | { type: 'done'; data: { messageId: string } }

export interface ResumeRequest {
  interruptId: string
  decision: 'approve' | 'reject'
  edits?: Partial<JobPostingInput>
}

export interface EmailCapabilities {
  gmailConnected: boolean
  canSend: boolean
  canCreateDraft: boolean
  supportsAttachments: boolean
  maxAttachmentMb: number
}

export interface EmailRequest {
  to: string[]
  cc?: string[]
  subject: string
  body: string
  attachmentDocumentIds?: string[]
  conversationId?: string
  messageId?: string
}

export interface EmailSendResult {
  messageId: string
  threadId: string
}

export interface EmailDraftResult {
  draftId: string
  viewUrl: string
}
