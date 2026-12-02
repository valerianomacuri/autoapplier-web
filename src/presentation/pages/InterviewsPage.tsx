import { errorMessage } from '@/domain/apiErrorMessages'
import { CalendarDays, Plus } from 'lucide-react'
import { useState } from 'react'
import type { Interview } from '@/domain/entities/Interview'
import type { InterviewType } from '@/domain/enums'
import { interviewTypeLabels } from '@/domain/labels'
import { InterviewCard } from '@/presentation/components/interviews/InterviewCard'
import { InterviewFormModal } from '@/presentation/components/interviews/InterviewFormModal'
import { Button } from '@/presentation/components/ui/Button'
import { ConfirmDialog } from '@/presentation/components/ui/ConfirmDialog'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Select } from '@/presentation/components/ui/Select'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { Tabs } from '@/presentation/components/ui/Tabs'
import { useToast } from '@/presentation/components/ui/Toast'
import { useDeleteInterview, useInterviews } from '@/presentation/queries/useInterviews'
import { useJobCompanies, useJobs } from '@/presentation/queries/useJobs'

type Status = 'upcoming' | 'past' | 'all'

const tabs: { value: Status; label: string }[] = [
  { value: 'upcoming', label: 'Próximas' },
  { value: 'past', label: 'Pasadas' },
  { value: 'all', label: 'Todas' },
]

const emptyByTab: Record<Status, string> = {
  upcoming: 'No tienes entrevistas próximas.',
  past: 'Aún no hay entrevistas pasadas.',
  all: 'Aún no registras entrevistas.',
}

export function InterviewsPage() {
  const toast = useToast()
  const [status, setStatus] = useState<Status>('upcoming')
  const [type, setType] = useState<InterviewType | ''>('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Interview | null>(null)
  const [deleting, setDeleting] = useState<Interview | null>(null)

  const { data, isLoading, isError, error, refetch } = useInterviews({ status, type: type || undefined })
  const remove = useDeleteInterview()
  // Opciones del combobox del formulario: posiciones guardadas + compañías.
  const jobs = useJobs({ limit: 100, offset: 0, sort: { field: 'company', dir: 'asc' } })
  const companies = useJobCompanies()

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (i: Interview) => {
    setEditing(i)
    setFormOpen(true)
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs tabs={tabs} value={status} onChange={setStatus} />
        <div className="flex items-center gap-2">
          <div className="w-44">
            <Select aria-label="Filtrar por tipo" value={type} onChange={(e) => setType(e.target.value as InterviewType | '')}>
              <option value="">Todos los tipos</option>
              {(Object.keys(interviewTypeLabels) as InterviewType[]).map((t) => (
                <option key={t} value={t}>
                  {interviewTypeLabels[t]}
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={openNew}>
            <Plus aria-hidden className="size-4" /> Nueva entrevista
          </Button>
        </div>
      </div>

      {isError ? (
        <ErrorBanner error={error} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Cargando entrevistas">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={emptyByTab[status]}
          action={<Button onClick={openNew}>Nueva entrevista</Button>}
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {data.map((i) => (
            <InterviewCard key={i.id} interview={i} onEdit={openEdit} onDelete={setDeleting} />
          ))}
        </ul>
      )}

      <InterviewFormModal
        open={formOpen}
        interview={editing}
        jobs={jobs.data?.items ?? []}
        companies={companies.data ?? []}
        onClose={() => setFormOpen(false)}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Eliminar entrevista"
        message={`¿Eliminar la entrevista con ${deleting?.companyName ?? ''}?`}
        busy={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast('Entrevista eliminada')
              setDeleting(null)
            },
            onError: (e) => {
              toast(errorMessage(e))
              setDeleting(null)
            },
          })
        }}
      />
    </div>
  )
}
