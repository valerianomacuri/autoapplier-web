import { Briefcase } from 'lucide-react'
import ReactMarkdown, { type Components } from 'react-markdown'
import { Link } from 'react-router'
import remarkGfm from 'remark-gfm'
import type { ChatMessage } from '@/domain/entities/Chat'
import { EmailComposerCard } from './EmailComposerCard'
import { StatusLine } from './StatusLine'

const markdownComponents: Components = {
  p: (props) => <p className="my-3 leading-7 first:mt-0 last:mb-0" {...props} />,
  ul: (props) => <ul className="my-3 list-disc space-y-1 pl-6" {...props} />,
  ol: (props) => <ol className="my-3 list-decimal space-y-1 pl-6" {...props} />,
  h1: (props) => <h1 className="mt-5 mb-2 text-xl font-semibold" {...props} />,
  h2: (props) => <h2 className="mt-5 mb-2 text-lg font-semibold" {...props} />,
  h3: (props) => <h3 className="mt-4 mb-2 font-semibold" {...props} />,
  a: (props) => <a className="underline" target="_blank" rel="noopener noreferrer" {...props} />,
  blockquote: (props) => <blockquote className="my-3 border-l-2 border-border pl-4 text-text-muted" {...props} />,
  pre: (props) => <pre className="my-3 overflow-x-auto rounded-xl bg-surface-2 p-4 text-sm" {...props} />,
  code: ({ className, ...props }) => (
    <code className={`rounded bg-surface-2 px-1 py-0.5 font-mono text-[0.9em] ${className ?? ''}`} {...props} />
  ),
  table: (props) => (
    <div className="my-3 overflow-x-auto">
      <table className="w-full border-collapse text-sm" {...props} />
    </div>
  ),
  th: (props) => <th className="border-b border-border px-3 py-2 text-left font-medium" {...props} />,
  td: (props) => <td className="border-b border-border px-3 py-2" {...props} />,
}

interface AssistantMessageProps {
  message: ChatMessage
  conversationId: string
  /** true si es el mensaje del run en curso. */
  live: boolean
  status: string | null
}

export function AssistantMessage({ message, conversationId, live, status }: AssistantMessageProps) {
  const { artifacts } = message
  return (
    <div className="min-w-0">
      {message.content && (
        <div className="break-words">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {message.content}
          </ReactMarkdown>
        </div>
      )}
      {live && <div className={message.content ? 'mt-2' : ''}><StatusLine label={status ?? 'Pensando…'} /></div>}
      {artifacts?.emailDraft && (
        <EmailComposerCard
          draft={artifacts.emailDraft}
          conversationId={conversationId}
          messageId={message.id}
          sentAt={artifacts.emailSent?.at}
        />
      )}
      {artifacts?.savedJobId && (
        <p className="mt-3 flex items-center gap-2 text-sm text-text-muted">
          <Briefcase aria-hidden className="size-4" />
          Posición guardada ·{' '}
          <Link to="/jobs" className="underline">
            Ver en Posiciones
          </Link>
        </p>
      )}
    </div>
  )
}
