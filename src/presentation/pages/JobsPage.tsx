import { Briefcase, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import type { JobSortField, JobsQuery } from '@/application/ports/JobsRepository'
import type { JobPosting } from '@/domain/entities/JobPosting'
import type { Modality } from '@/domain/enums'
import { modalityLabels } from '@/domain/labels'
import { JobDetailDrawer } from '@/presentation/components/jobs/JobDetailDrawer'
import { JobsTable } from '@/presentation/components/jobs/JobsTable'
import { Button } from '@/presentation/components/ui/Button'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { ErrorBanner } from '@/presentation/components/ui/ErrorBanner'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { useJobs } from '@/presentation/queries/useJobs'

const PAGE_SIZE = 25

export function JobsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [q, setQ] = useState('')
  const [modality, setModality] = useState<Modality | ''>('')
  const [sort, setSort] = useState<JobsQuery['sort']>({ field: 'createdAt', dir: 'desc' })
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<JobPosting | null>(null)

  // Debounce 300 ms del buscador.
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim())
      setPage(0)
    }, 300)
    return () => clearTimeout(t)
  }, [search])

  const query: JobsQuery = { q: q || undefined, modality: modality || undefined, limit: PAGE_SIZE, offset: page * PAGE_SIZE, sort }
  const { data, isLoading, isError, error, refetch, isFetching } = useJobs(query)

  const hasFilters = q !== '' || modality !== ''
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1

  function toggleSort(field: JobSortField) {
    setSort((s) => (s.field === field ? { field, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: field === 'createdAt' ? 'desc' : 'asc' }))
    setPage(0)
  }

  return (
    <div className="mx-auto w-full max-w-6xl p-4">
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="min-w-0 flex-1 basis-56">
          <Input
            type="search"
            aria-label="Buscar posiciones"
            placeholder="Buscar por compañía, posición o tecnología"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            aria-label="Filtrar por modalidad"
            value={modality}
            onChange={(e) => {
              setModality(e.target.value as Modality | '')
              setPage(0)
            }}
          >
            <option value="">Todas las modalidades</option>
            {(Object.keys(modalityLabels) as Modality[]).map((m) => (
              <option key={m} value={m}>
                {modalityLabels[m]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {isError ? (
        <ErrorBanner error={error} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Cargando posiciones">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        hasFilters ? (
          <EmptyState icon={Briefcase} title="No hay posiciones que coincidan con la búsqueda." />
        ) : (
          <EmptyState
            icon={Briefcase}
            title="Aún no tienes posiciones guardadas. Pega una job description en el chat."
            action={<Button onClick={() => navigate('/')}>Ir al chat</Button>}
          />
        )
      ) : (
        <>
          <div className={isFetching ? 'opacity-70 transition-opacity' : ''}>
            <JobsTable jobs={data.items} sort={sort} onSort={toggleSort} onSelect={setSelected} />
          </div>
          <div className="mt-3 flex items-center justify-between text-sm text-text-muted">
            <span>
              {data.total} {data.total === 1 ? 'posición' : 'posiciones'}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="ghost" aria-label="Página anterior" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft aria-hidden className="size-4" />
              </Button>
              <span>
                {page + 1} / {totalPages}
              </span>
              <Button
                variant="ghost"
                aria-label="Página siguiente"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight aria-hidden className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}

      <JobDetailDrawer job={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
