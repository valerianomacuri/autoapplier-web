import { Briefcase, TriangleAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Interrupt, ResumeRequest } from '@/domain/entities/Chat'
import type { JobPostingInput, Salary } from '@/domain/entities/JobPosting'
import type { Modality } from '@/domain/enums'
import { modalityLabels } from '@/domain/labels'
import { isValidEmail, validateJobInput } from '@/domain/rules'
import { Button } from '@/presentation/components/ui/Button'
import { ChipsInput } from '@/presentation/components/ui/ChipsInput'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'

interface SaveJobConfirmCardProps {
  interrupt: Interrupt
  busy: boolean
  onResolve: (request: ResumeRequest) => void
}

const PERIODS: { value: string; label: string }[] = [
  { value: '', label: '—' },
  { value: 'hour', label: 'hora' },
  { value: 'day', label: 'día' },
  { value: 'week', label: 'semana' },
  { value: 'month', label: 'mes' },
  { value: 'year', label: 'año' },
]

function Field({ label, error, children, className = '' }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1 ${className}`}>
      <span className="text-text-muted">{label}</span>
      {children}
      {error && <span className="block text-xs text-danger">{error}</span>}
    </label>
  )
}

const toNumber = (s: string): number | null => (s.trim() === '' || Number.isNaN(Number(s)) ? null : Number(s))
const orNull = (s: string): string | null => (s.trim() === '' ? null : s.trim())

export function SaveJobConfirmCard({ interrupt, busy, onResolve }: SaveJobConfirmCardProps) {
  const original = interrupt.payload.job
  const [company, setCompany] = useState(original.company)
  const [position, setPosition] = useState(original.position)
  const [technologies, setTechnologies] = useState(original.technologies)
  const [modality, setModality] = useState<Modality>(original.modality)
  const [location, setLocation] = useState(original.location ?? '')
  const [seniority, setSeniority] = useState(original.seniority ?? '')
  const [salaryRaw, setSalaryRaw] = useState(original.salary?.raw ?? '')
  const [salaryMin, setSalaryMin] = useState(original.salary?.min?.toString() ?? '')
  const [salaryMax, setSalaryMax] = useState(original.salary?.max?.toString() ?? '')
  const [currency, setCurrency] = useState(original.salary?.currency ?? '')
  const [period, setPeriod] = useState(original.salary?.period ?? '')
  const [contactEmail, setContactEmail] = useState(original.contactEmail ?? '')
  const [url, setUrl] = useState(original.url ?? '')
  const [submitted, setSubmitted] = useState(false)

  const salary: Salary | null =
    [salaryRaw, salaryMin, salaryMax, currency, period].every((v) => v.trim() === '')
      ? null
      : { raw: orNull(salaryRaw), min: toNumber(salaryMin), max: toNumber(salaryMax), currency: orNull(currency), period: orNull(period) }

  const current: JobPostingInput = {
    ...original,
    company: company.trim(),
    position: position.trim(),
    technologies,
    modality,
    location: orNull(location),
    seniority: orNull(seniority),
    salary,
    contactEmail: orNull(contactEmail),
    url: orNull(url),
  }
  const errors = validateJobInput(current)
  const hasErrors = Object.keys(errors).length > 0

  const approve = () => {
    setSubmitted(true)
    if (hasErrors) return
    // Solo los campos cambiados.
    const edits: Partial<JobPostingInput> = {}
    for (const key of Object.keys(current) as (keyof JobPostingInput)[]) {
      if (JSON.stringify(current[key]) !== JSON.stringify(original[key])) Object.assign(edits, { [key]: current[key] })
    }
    onResolve({
      interruptId: interrupt.id,
      decision: 'approve',
      ...(Object.keys(edits).length > 0 && { edits }),
    })
  }

  const show = (e?: string) => (submitted ? e : undefined)

  return (
    <section aria-label="Confirmar guardado de la posición" className="space-y-3 rounded-xl bg-surface-2 p-4 text-sm">
      <h3 className="flex items-center gap-2 font-medium">
        <Briefcase aria-hidden className="size-4" />
        ¿Guardar esta posición en tu tabla?
      </h3>
      {interrupt.payload.duplicateOf && (
        <p className="flex items-center gap-2 rounded-lg bg-surface p-2">
          <TriangleAlert aria-hidden className="size-4 shrink-0 text-danger" />
          <span>
            Parece duplicada de una posición ya guardada.{' '}
            <Link to="/jobs" className="underline">
              Ver posiciones
            </Link>
          </span>
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Compañía" error={show(errors.company)}>
          <Input value={company} onChange={(e) => setCompany(e.target.value)} />
        </Field>
        <Field label="Posición" error={show(errors.position)}>
          <Input value={position} onChange={(e) => setPosition(e.target.value)} />
        </Field>
      </div>

      <div className="space-y-1">
        <span className="block text-text-muted">Tecnologías</span>
        <ChipsInput value={technologies} onChange={setTechnologies} label="Añadir tecnología" placeholder="Python, FastAPI…" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Modalidad">
          <Select value={modality} onChange={(e) => setModality(e.target.value as Modality)}>
            {(Object.keys(modalityLabels) as Modality[]).map((m) => (
              <option key={m} value={m}>
                {modalityLabels[m]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Ubicación">
          <Input value={location} onChange={(e) => setLocation(e.target.value)} />
        </Field>
        <Field label="Seniority">
          <Input value={seniority} onChange={(e) => setSeniority(e.target.value)} />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Salario (texto)" className="sm:col-span-2">
          <Input value={salaryRaw} onChange={(e) => setSalaryRaw(e.target.value)} />
        </Field>
        <Field label="Mínimo" error={show(errors.salary)}>
          <Input type="number" inputMode="decimal" min={0} value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
        </Field>
        <Field label="Máximo">
          <Input type="number" inputMode="decimal" min={0} value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
        </Field>
        <Field label="Moneda">
          <Input value={currency} maxLength={3} onChange={(e) => setCurrency(e.target.value.toUpperCase())} />
        </Field>
        <Field label="Periodo">
          <Select value={period} onChange={(e) => setPeriod(e.target.value)}>
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Email de contacto" error={show(errors.contactEmail)}>
          <Input type="email" value={contactEmail} aria-invalid={!!contactEmail && !isValidEmail(contactEmail)} onChange={(e) => setContactEmail(e.target.value)} />
        </Field>
        <Field label="URL" error={show(errors.url)}>
          <Input type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
        </Field>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() => onResolve({ interruptId: interrupt.id, decision: 'reject' })}
        >
          No guardar
        </Button>
        <Button onClick={approve} disabled={busy}>
          Guardar
        </Button>
      </div>
    </section>
  )
}
