import { errorMessage } from '@/domain/apiErrorMessages'
import { ExternalLink } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import type { JobPosting, JobPostingInput, Salary } from '@/domain/entities/JobPosting'
import type { Modality } from '@/domain/enums'
import { modalityLabels } from '@/domain/labels'
import { Button } from '@/presentation/components/ui/Button'
import { ConfirmDialog } from '@/presentation/components/ui/ConfirmDialog'
import { Drawer } from '@/presentation/components/ui/Drawer'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { useToast } from '@/presentation/components/ui/Toast'
import { useDeleteJob, useUpdateJob } from '@/presentation/queries/useJobs'

const blank = (v: string) => (v.trim() === '' ? null : v.trim())
const num = (v: string) => (v.trim() === '' ? null : Number(v))

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[13px] text-text-muted">{label}</span>
      {children}
    </label>
  )
}

function JobForm({ job, onClose }: { job: JobPosting; onClose: () => void }) {
  const toast = useToast()
  const update = useUpdateJob()
  const remove = useDeleteJob()
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [company, setCompany] = useState(job.company)
  const [position, setPosition] = useState(job.position)
  const [technologies, setTechnologies] = useState(job.technologies.join(', '))
  const [modality, setModality] = useState<Modality>(job.modality)
  const [location, setLocation] = useState(job.location ?? '')
  const [seniority, setSeniority] = useState(job.seniority ?? '')
  const [contactEmail, setContactEmail] = useState(job.contactEmail ?? '')
  const [url, setUrl] = useState(job.url ?? '')
  const [min, setMin] = useState(job.salary?.min?.toString() ?? '')
  const [max, setMax] = useState(job.salary?.max?.toString() ?? '')
  const [currency, setCurrency] = useState(job.salary?.currency ?? '')
  const [period, setPeriod] = useState(job.salary?.period ?? '')
  const [raw, setRaw] = useState(job.salary?.raw ?? '')

  function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const salary: Salary | null =
      [min, max, currency, period, raw].every((v) => v.trim() === '')
        ? null
        : { min: num(min), max: num(max), currency: blank(currency), period: blank(period), raw: blank(raw) }
    const patch: Partial<JobPostingInput> = {
      company: company.trim(),
      position: position.trim(),
      technologies: technologies.split(',').map((t) => t.trim()).filter(Boolean),
      modality,
      location: blank(location),
      seniority: blank(seniority),
      contactEmail: blank(contactEmail),
      url: blank(url),
      salary,
    }
    update.mutate(
      { id: job.id, patch },
      {
        onSuccess: () => {
          toast('Guardado')
          onClose()
        },
        onError: (err) => setError(errorMessage(err)),
      },
    )
  }

  function confirmDelete() {
    remove.mutate(job.id, {
      onSuccess: () => {
        toast('Posición eliminada')
        onClose()
      },
      onError: (err) => {
        setConfirming(false)
        setError(errorMessage(err))
      },
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <Field label="Compañía">
        <Input value={company} onChange={(e) => setCompany(e.target.value)} required />
      </Field>
      <Field label="Posición">
        <Input value={position} onChange={(e) => setPosition(e.target.value)} required />
      </Field>
      <Field label="Tecnologías (separadas por coma)">
        <Input value={technologies} onChange={(e) => setTechnologies(e.target.value)} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Modalidad">
          <Select value={modality} onChange={(e) => setModality(e.target.value as Modality)}>
            {(Object.keys(modalityLabels) as Modality[]).map((m) => (
              <option key={m} value={m}>
                {modalityLabels[m]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Seniority">
          <Input value={seniority} onChange={(e) => setSeniority(e.target.value)} />
        </Field>
      </div>
      <Field label="Ubicación">
        <Input value={location} onChange={(e) => setLocation(e.target.value)} />
      </Field>
      <fieldset className="rounded-lg bg-surface-2 p-3">
        <legend className="px-1 text-[13px] text-text-muted">Salario</legend>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Mínimo">
            <Input type="number" min={0} value={min} onChange={(e) => setMin(e.target.value)} />
          </Field>
          <Field label="Máximo">
            <Input type="number" min={0} value={max} onChange={(e) => setMax(e.target.value)} />
          </Field>
          <Field label="Moneda">
            <Input value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="USD" />
          </Field>
          <Field label="Periodo">
            <Select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="">—</option>
              <option value="hour">Hora</option>
              <option value="day">Día</option>
              <option value="week">Semana</option>
              <option value="month">Mes</option>
              <option value="year">Año</option>
            </Select>
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Texto original">
            <Input value={raw} onChange={(e) => setRaw(e.target.value)} />
          </Field>
        </div>
      </fieldset>
      <Field label="Email de contacto">
        <Input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
      </Field>
      <Field label="URL">
        <Input type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
      </Field>
      {job.url && (
        <a
          href={job.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm text-text-muted underline hover:text-text"
        >
          <ExternalLink aria-hidden className="size-3.5" /> Abrir oferta
        </a>
      )}
      <details className="rounded-lg bg-surface-2 p-3 text-sm">
        <summary className="cursor-pointer text-[13px] text-text-muted">Job description original</summary>
        <p className="mt-2 max-h-64 overflow-y-auto whitespace-pre-wrap">{job.rawDescription}</p>
      </details>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-between gap-2 pt-1">
        <Button variant="ghost" className="text-danger" onClick={() => setConfirming(true)}>
          Eliminar
        </Button>
        <Button type="submit" disabled={update.isPending}>
          Guardar cambios
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        title="Eliminar posición"
        message={`¿Eliminar "${job.position}" en ${job.company}? Esta acción no se puede deshacer.`}
        busy={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setConfirming(false)}
      />
    </form>
  )
}

export function JobDetailDrawer({ job, onClose }: { job: JobPosting | null; onClose: () => void }) {
  return (
    <Drawer open={job !== null} title="Detalle de la posición" onClose={onClose}>
      {job && <JobForm key={job.id} job={job} onClose={onClose} />}
    </Drawer>
  )
}
