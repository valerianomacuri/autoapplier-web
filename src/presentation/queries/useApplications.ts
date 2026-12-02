import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeps } from '@/app/DepsProvider'
import type { ApplicationDay } from '@/domain/entities/ApplicationDay'
import { keys } from './keys'

export function useApplicationDays(from: string) {
  const { applications } = useDeps()
  return useQuery({ queryKey: keys.applications.days(from), queryFn: () => applications.listDays({ from }) })
}

/** Suma `amount` a un día. Con `optimistic` actualiza la caché antes de la respuesta (botón +1). */
export function useAddToDay(optimistic = false) {
  const { applications } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ day, amount }: { day: string; amount: number }) => applications.addToDay(day, amount),
    onMutate: async ({ day, amount }) => {
      if (!optimistic) return { snapshot: [] as [readonly unknown[], ApplicationDay[] | undefined][] }
      await qc.cancelQueries({ queryKey: keys.applications.all })
      const snapshot = qc.getQueriesData<ApplicationDay[]>({ queryKey: keys.applications.all })
      qc.setQueriesData<ApplicationDay[]>({ queryKey: keys.applications.all }, (old) => {
        if (!old) return old
        const exists = old.some((d) => d.day === day)
        const next = exists
          ? old.map((d) => (d.day === day ? { ...d, count: d.count + amount } : d))
          : [{ day, count: amount, updatedAt: new Date().toISOString() }, ...old]
        return next.sort((a, b) => b.day.localeCompare(a.day))
      })
      return { snapshot }
    },
    onError: (_e, _v, ctx) => ctx?.snapshot.forEach(([key, data]) => qc.setQueryData(key, data)),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: keys.dashboard.all })
      return qc.invalidateQueries({ queryKey: keys.applications.all })
    },
  })
}

export function useSetDay() {
  const { applications } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ day, count }: { day: string; count: number }) => applications.setDay(day, count),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.dashboard.all })
      return qc.invalidateQueries({ queryKey: keys.applications.all })
    },
  })
}

export function useRemoveDay() {
  const { applications } = useDeps()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (day: string) => applications.removeDay(day),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.dashboard.all })
      return qc.invalidateQueries({ queryKey: keys.applications.all })
    },
  })
}
