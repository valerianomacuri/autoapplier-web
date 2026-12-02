import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowDown, ArrowUp } from 'lucide-react'
import type { JobSortField, JobsQuery } from '@/application/ports/JobsRepository'
import type { JobPosting } from '@/domain/entities/JobPosting'
import { modalityLabels } from '@/domain/labels'
import { formatSalary } from '@/domain/rules'
import { Badge } from '@/presentation/components/ui/Badge'
import { Table, TBody, Td, Th, THead, Tr } from '@/presentation/components/ui/Table'

interface JobsTableProps {
  jobs: JobPosting[]
  sort: JobsQuery['sort']
  onSort: (field: JobSortField) => void
  onSelect: (job: JobPosting) => void
}

function SortHeader({ field, label, sort, onSort }: { field: JobSortField; label: string } & Pick<JobsTableProps, 'sort' | 'onSort'>) {
  const active = sort.field === field
  const Icon = sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <Th aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => onSort(field)} className="inline-flex items-center gap-1 hover:text-text">
        {label}
        {active && <Icon aria-hidden className="size-3" />}
      </button>
    </Th>
  )
}

export function JobsTable({ jobs, sort, onSort, onSelect }: JobsTableProps) {
  return (
    <Table>
      <THead>
        <tr>
          <SortHeader field="company" label="Compañía" sort={sort} onSort={onSort} />
          <SortHeader field="position" label="Posición" sort={sort} onSort={onSort} />
          <Th>Tecnologías</Th>
          <Th>Modalidad</Th>
          <Th>Salario</Th>
          <Th>Ubicación</Th>
          <SortHeader field="createdAt" label="Guardada" sort={sort} onSort={onSort} />
        </tr>
      </THead>
      <TBody>
        {jobs.map((job) => (
          <Tr
            key={job.id}
            tabIndex={0}
            className="cursor-pointer"
            onClick={() => onSelect(job)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSelect(job)
            }}
          >
            <Td className="font-medium">{job.company}</Td>
            <Td>{job.position}</Td>
            <Td>
              <div className="flex flex-wrap gap-1">
                {job.technologies.slice(0, 4).map((t) => (
                  <Badge key={t}>{t}</Badge>
                ))}
                {job.technologies.length > 4 && <Badge>+{job.technologies.length - 4}</Badge>}
              </div>
            </Td>
            <Td>{job.modality === 'unknown' ? '—' : <Badge>{modalityLabels[job.modality]}</Badge>}</Td>
            <Td className="whitespace-nowrap">{formatSalary(job.salary)}</Td>
            <Td>{job.location ?? '—'}</Td>
            <Td className="whitespace-nowrap text-text-muted">
              {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true, locale: es })}
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  )
}
