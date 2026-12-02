import type { SeriesGranularity, SeriesRange } from './entities/Dashboard'
import type { Interview } from './entities/Interview'
import type { Salary } from './entities/JobPosting'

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

/** ISO → { date, time } en la zona local del navegador. */
export function splitScheduledAt(iso: string): { date: string; time: string } {
  const d = new Date(iso)
  return { date: toDayString(d), time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }
}
