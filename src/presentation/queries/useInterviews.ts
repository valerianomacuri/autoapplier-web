import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeps } from '@/app/DepsProvider'
import type { InterviewsQuery } from '@/application/ports/InterviewsRepository'
import type { InterviewInput } from '@/domain/entities/Interview'
import { keys } from './keys'

export function useInterviews(query: InterviewsQuery) {
  const { interviews } = useDeps()
  return useQuery({ queryKey: keys.interviews.list(query), queryFn: () => interviews.list(query) })
}

export function useSaveInterview() {
  const { interviews } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: InterviewInput }) =>
      id ? interviews.update(id, input) : interviews.create(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.dashboard.all })
      return qc.invalidateQueries({ queryKey: keys.interviews.all })
    },
  })
}

export function useDeleteInterview() {
  const { interviews } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => interviews.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.dashboard.all })
      return qc.invalidateQueries({ queryKey: keys.interviews.all })
    },
  })
}
