import type { SeriesGranularity, SeriesRange } from './entities/Dashboard'
import type { Interview } from './entities/Interview'
import type { Salary } from './entities/JobPosting'
import type { KnowledgeDocument } from './entities/KnowledgeDocument'

const nf = new Intl.NumberFormat('es-PE')

const periodLabels: Record<string, string> = {
  hour: 'hora',
  day: 'día',
  week: 'semana',
  month: 'mes',
  year: 'año',
}

/** `USD 4.000–5.000 / mes`; usa `raw` si existe; "—" si no hay datos. */
export function formatSalary(salary: Salary | null): string {
  if (!salary) return '—'
  if (salary.raw) return salary.raw
  const { min, max, currency, period } = salary
  if (min == null && max == null) return '—'
  const range = min != null && max != null && min !== max ? `${nf.format(min)}–${nf.format(max)}` : nf.format((min ?? max)!)
  const per = period ? ` / ${periodLabels[period] ?? period}` : ''
  return `${currency ? `${currency} ` : ''}${range}${per}`
}

export function isUpcoming(interview: Pick<Interview, 'scheduledAt'>, now: Date): boolean {
  return new Date(interview.scheduledAt).getTime() > now.getTime()
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Fecha local (zona del navegador) en formato YYYY-MM-DD. */
export function toDayString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayString(now: Date = new Date()): string {
  return toDayString(now)
}

/** Parsea YYYY-MM-DD como fecha local (mediodía, para evitar saltos por zona). */
export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

export function isFutureDay(day: string, now: Date = new Date()): boolean {
  return day > todayString(now)
}

/** Rangos válidos por granularidad (05-dashboard.md). */
export function allowedRanges(granularity: SeriesGranularity): SeriesRange[] {
  switch (granularity) {
    case 'day':
      return [7, 30, 90]
    case 'week':
      return [30, 90]
    case 'month':
      return [90, 365]
  }
}

/** Mantiene el rango si es válido para la granularidad; si no, usa el primero permitido. */
export function adjustRange(granularity: SeriesGranularity, range: SeriesRange): SeriesRange {
  const allowed = allowedRanges(granularity)
  return allowed.includes(range) ? range : allowed[0]
}

/** Debe coincidir con MAX_UPLOAD_MB del backend (el servidor responde 413 si se excede). */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const ALLOWED_DOCUMENT_EXTENSIONS = ['.pdf', '.docx', '.md', '.txt'] as const

/** Devuelve un mensaje de error en español, o null si el archivo es válido. */
export function validateDocumentFile(name: string, sizeBytes: number): string | null {
  const dot = name.lastIndexOf('.')
  const ext = dot >= 0 ? name.slice(dot).toLowerCase() : ''
  if (!(ALLOWED_DOCUMENT_EXTENSIONS as readonly string[]).includes(ext)) return 'Solo se admiten PDF, DOCX, Markdown o texto plano.'
  if (sizeBytes === 0) return 'El archivo está vacío.'
  if (sizeBytes > MAX_UPLOAD_BYTES) return `El archivo supera el máximo de ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.`
  return null
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function hasPendingDocuments(docs: readonly Pick<KnowledgeDocument, 'status'>[] | undefined): boolean {
  return !!docs?.some((d) => d.status === 'pending' || d.status === 'processing')
}

/** Fecha + hora locales → ISO-8601 con offset de la zona del navegador. */
export function toScheduledAt(date: string, time: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const local = new Date(y, m - 1, d, hh, mm)
  const offset = -local.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const abs = Math.abs(offset)
  return `${date}T${pad(hh)}:${pad(mm)}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
}

// ── Chat ────────────────────────────────────────────────────────────────

export const MAX_MESSAGE_CHARS = 30_000
export const COUNTER_FROM_CHARS = 25_000
export const MAX_EMAIL_RECIPIENTS = 5

export type ConversationGroup = 'Hoy' | 'Ayer' | 'Últimos 7 días' | 'Últimos 30 días' | 'Anteriores'
const GROUP_ORDER: ConversationGroup[] = ['Hoy', 'Ayer', 'Últimos 7 días', 'Últimos 30 días', 'Anteriores']

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

export function conversationGroup(updatedAt: string, now: Date): ConversationGroup {
  const days = Math.round((startOfDay(now) - startOfDay(new Date(updatedAt))) / 86_400_000)
  if (days <= 0) return 'Hoy'
  if (days === 1) return 'Ayer'
  if (days <= 7) return 'Últimos 7 días'
  if (days <= 30) return 'Últimos 30 días'
  return 'Anteriores'
}

/** Agrupa por `updatedAt` conservando el orden recibido (desc) y el orden fijo de grupos. */
export function groupConversations<T extends { updatedAt: string }>(
  items: readonly T[],
  now: Date = new Date(),
): { group: ConversationGroup; items: T[] }[] {
  const buckets = new Map<ConversationGroup, T[]>()
  for (const item of items) {
    const g = conversationGroup(item.updatedAt, now)
    buckets.set(g, [...(buckets.get(g) ?? []), item])
  }
  return GROUP_ORDER.filter((g) => buckets.has(g)).map((g) => ({ group: g, items: buckets.get(g)! }))
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim())
}

export function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

/** Mensaje de error en español, o null si la lista de destinatarios es válida (1–5 emails). */
export function validateEmailList(list: readonly string[]): string | null {
  if (list.length === 0) return 'Añade al menos un destinatario.'
  if (list.length > MAX_EMAIL_RECIPIENTS) return `Máximo ${MAX_EMAIL_RECIPIENTS} destinatarios.`
  const bad = list.find((e) => !isValidEmail(e))
  return bad ? `"${bad}" no es un email válido.` : null
}

export interface JobInputErrors {
  company?: string
  position?: string
  salary?: string
  contactEmail?: string
  url?: string
}

export function validateJobInput(job: {
  company: string
  position: string
  salary: { min: number | null; max: number | null } | null
  contactEmail: string | null
  url: string | null
}): JobInputErrors {
  const errors: JobInputErrors = {}
  if (!job.company.trim()) errors.company = 'Requerido'
  if (!job.position.trim()) errors.position = 'Requerido'
  const { min, max } = job.salary ?? { min: null, max: null }
  if (min != null && max != null && min > max) errors.salary = 'El mínimo no puede superar al máximo'
  if (job.contactEmail && !isValidEmail(job.contactEmail)) errors.contactEmail = 'Email no válido'
  if (job.url && !isValidUrl(job.url)) errors.url = 'URL no válida'
  return errors
}

export function totalBytes(items: readonly { sizeBytes: number }[]): number {
  return items.reduce((sum, i) => sum + i.sizeBytes, 0)
}

/** ISO → "14:05" en la zona local. */
export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

/** ISO → { date, time } en la zona local del navegador. */
export function splitScheduledAt(iso: string): { date: string; time: string } {
  const d = new Date(iso)
  return { date: toDayString(d), time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }
}
