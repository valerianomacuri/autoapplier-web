import { format, formatDistanceToNowStrict } from 'date-fns'
import { es } from 'date-fns/locale'
import { ExternalLink, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import type { Interview } from '@/domain/entities/Interview'
import type { InterviewType } from '@/domain/enums'
import { interviewTypeLabels } from '@/domain/labels'

const typeColors: Record<InterviewType, string> = {
  hr: 'bg-sky-500/15',
  technical_theory: 'bg-violet-500/15',
  live_coding: 'bg-emerald-500/15',
  take_home_defense: 'bg-amber-500/15',
  system_design: 'bg-rose-500/15',
  algorithms: 'bg-indigo-500/15',
  cultural: 'bg-teal-500/15',
}

interface InterviewCardProps {
  interview: Interview
  onEdit: (interview: Interview) => void
  onDelete: (interview: Interview) => void
}

export function InterviewCard({ interview, onEdit, onDelete }: InterviewCardProps) {
  const date = new Date(interview.scheduledAt)
  return (
    <li className="flex items-start justify-between gap-3 rounded-xl bg-surface-2 p-4">
      <div className="min-w-0 space-y-1.5">
        <p className="text-sm text-text-muted">
          {format(date, "EEE d MMM · HH:mm", { locale: es })} · {formatDistanceToNowStrict(date, { addSuffix: true, locale: es })}
        </p>
        <p className="truncate text-base font-medium">{interview.companyName}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${typeColors[interview.type]}`}>
            {interviewTypeLabels[interview.type]}
          </span>
          {interview.jobUrl && (
            <a
              href={interview.jobUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm text-text-muted underline hover:text-text"
            >
              Ver JD <ExternalLink aria-hidden className="size-3" />
            </a>
          )}
          {interview.jobPostingId && (
            <Link to="/jobs" className="text-sm text-text-muted underline hover:text-text">
              Ver posición
            </Link>
          )}
        </div>
      </div>
      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          aria-label={`Editar entrevista con ${interview.companyName}`}
          onClick={() => onEdit(interview)}
          className="rounded-lg p-1.5 text-text-muted hover:bg-surface hover:text-text"
        >
          <Pencil aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          aria-label={`Eliminar entrevista con ${interview.companyName}`}
          onClick={() => onDelete(interview)}
          className="rounded-lg p-1.5 text-text-muted hover:bg-surface hover:text-danger"
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </div>
    </li>
  )
}
