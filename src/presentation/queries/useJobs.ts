import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeps } from '@/app/DepsProvider'
import type { JobsQuery } from '@/application/ports/JobsRepository'
import type { JobPostingInput } from '@/domain/entities/JobPosting'
import { keys } from './keys'

export function useJobs(query: JobsQuery) {
  const { jobs } = useDeps()
  return useQuery({ queryKey: keys.jobs.list(query), queryFn: () => jobs.list(query), placeholderData: keepPreviousData })
}

export function useJobCompanies() {
  const { jobs } = useDeps()
  return useQuery({ queryKey: keys.jobs.companies, queryFn: () => jobs.companies() })
}

export function useUpdateJob() {
  const { jobs } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<JobPostingInput> }) => jobs.update(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.jobs.all }),
  })
}

export function useDeleteJob() {
  const { jobs } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => jobs.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.jobs.all }),
  })
}
