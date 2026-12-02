import { errorMessage } from '@/domain/apiErrorMessages'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Plus } from 'lucide-react'
import { Button } from '@/presentation/components/ui/Button'
import { useToast } from '@/presentation/components/ui/Toast'
import { useAddToDay } from '@/presentation/queries/useApplications'
import { todayString } from '@/domain/rules'

export function TodayCounter({ count }: { count: number }) {
  const toast = useToast()
  const add = useAddToDay(true)

  return (
    <div className="flex items-center gap-4">
      <div>
        <p className="text-sm text-text-muted">Hoy · {format(new Date(), "EEE d MMM", { locale: es })}</p>
        <p className="text-5xl font-semibold tabular-nums" aria-live="polite">
          {count}
        </p>
      </div>
      <Button
        aria-label="Sumar una aplicación hoy"
        onClick={() => add.mutate({ day: todayString(), amount: 1 }, { onError: (e) => toast(errorMessage(e)) })}
      >
        <Plus aria-hidden className="size-4" /> 1
      </Button>
    </div>
  )
}
