import { errorMessage } from '@/domain/apiErrorMessages'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import type { Interview } from '@/domain/entities/Interview'
import type { JobPosting } from '@/domain/entities/JobPosting'
import type { InterviewType } from '@/domain/enums'
import { interviewTypeLabels } from '@/domain/labels'
import { splitScheduledAt, toScheduledAt } from '@/domain/rules'
import { Button } from '@/presentation/components/ui/Button'
import { Combobox, type ComboboxOption } from '@/presentation/components/ui/Combobox'
import { Input } from '@/presentation/components/ui/Input'
import { Modal } from '@/presentation/components/ui/Modal'
import { Select } from '@/presentation/components/ui/Select'
import { useToast } from '@/presentation/components/ui/Toast'
import { useSaveInterview } from '@/presentation/queries/useInterviews'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[13px] text-text-muted">{label}</span>
      {children}
    </label>
  )
}

interface FormProps {
  interview: Interview | null
  jobs: JobPosting[]
  companies: string[]
  onClose: () => void
}

function InterviewForm({ interview, jobs, companies, onClose }: FormProps) {
  const toast = useToast()
  const save = useSaveInterview()
  const initial = interview ? splitScheduledAt(interview.scheduledAt) : { date: '', time: '' }

  const [companyName, setCompanyName] = useState(interview?.companyName ?? '')
  const [jobPostingId, setJobPostingId] = useState<string | null>(interview?.jobPostingId ?? null)
  const [date, setDate] = useState(initial.date)
  const [time, setTime] = useState(initial.time)
  const [type, setType] = useState<InterviewType>(interview?.type ?? 'hr')
  const [jobUrl, setJobUrl] = useState(interview?.jobUrl ?? '')
  const [error, setError] = useState<string | null>(null)

  const options = useMemo<ComboboxOption[]>(
    () => [
      ...jobs.map((j) => ({ key: `job:${j.id}`, label: `${j.company} — ${j.position}` })),
      ...companies.map((c) => ({ key: `company:${c}`, label: c })),
    ],
    [jobs, companies],
  )

  function select(option: ComboboxOption) {
    if (option.key.startsWith('job:')) {
      const job = jobs.find((j) => `job:${j.id}` === option.key)
      if (!job) return
      setCompanyName(job.company)
      setJobPostingId(job.id)
      if (job.url) setJobUrl(job.url)
    } else {
      setCompanyName(option.label)
      setJobPostingId(null)
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!companyName.trim()) return setError('Indica la compañía.')
    save.mutate(
      {
        id: interview?.id,
        input: {
          companyName: companyName.trim(),
          jobPostingId,
          scheduledAt: toScheduledAt(date, time),
          type,
          jobUrl: jobUrl.trim() || null,
        },
      },
      {
        onSuccess: () => {
          toast(interview ? 'Entrevista actualizada' : 'Entrevista creada')
          onClose()
        },
        onError: (err) => setError(errorMessage(err)),
      },
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <Field label="Compañía">
        <Combobox
          aria-label="Compañía"
          value={companyName}
          options={options}
          placeholder="Escribe o elige una posición guardada"
          required
          onChangeText={(text) => {
            setCompanyName(text)
            setJobPostingId(null)
          }}
          onSelect={select}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fecha">
          <Input type="date" value={date} required onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Hora">
          <Input type="time" value={time} required onChange={(e) => setTime(e.target.value)} />
        </Field>
      </div>
      <Field label="Tipo">
        <Select value={type} onChange={(e) => setType(e.target.value as InterviewType)}>
          {(Object.keys(interviewTypeLabels) as InterviewType[]).map((t) => (
            <option key={t} value={t}>
              {interviewTypeLabels[t]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="URL de la job description (opcional)">
        <Input type="url" value={jobUrl} placeholder="https://" onChange={(e) => setJobUrl(e.target.value)} />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {interview ? 'Guardar cambios' : 'Crear entrevista'}
        </Button>
      </div>
    </form>
  )
}

interface ModalProps extends FormProps {
  open: boolean
}

export function InterviewFormModal({ open, ...form }: ModalProps) {
  return (
    <Modal open={open} title={form.interview ? 'Editar entrevista' : 'Nueva entrevista'} onClose={form.onClose}>
      {/* Se monta solo abierto: el estado del formulario se reinicia en cada apertura. */}
      <InterviewForm key={form.interview?.id ?? 'new'} {...form} />
    </Modal>
  )
}
