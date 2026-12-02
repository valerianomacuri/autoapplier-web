import { errorMessage } from '@/domain/apiErrorMessages'
import { useState, type FormEvent } from 'react'
import { todayString } from '@/domain/rules'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { useToast } from '@/presentation/components/ui/Toast'
import { useAddToDay } from '@/presentation/queries/useApplications'

export function AddDayForm() {
  const toast = useToast()
  const add = useAddToDay()
  const [day, setDay] = useState(todayString())
  const [amount, setAmount] = useState('1')

  function submit(e: FormEvent) {
    e.preventDefault()
    add.mutate(
      { day, amount: Number(amount) },
      {
        onSuccess: () => {
          toast('Guardado')
          setAmount('1')
        },
        onError: (err) => toast(errorMessage(err)),
      },
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
      <label className="text-sm">
        <span className="mb-1 block text-[13px] text-text-muted">Fecha</span>
        <Input type="date" value={day} max={todayString()} required onChange={(e) => setDay(e.target.value)} />
      </label>
      <label className="w-24 text-sm">
        <span className="mb-1 block text-[13px] text-text-muted">Cantidad</span>
        <Input type="number" min={1} max={100} step={1} value={amount} required onChange={(e) => setAmount(e.target.value)} />
      </label>
      <Button type="submit" disabled={add.isPending || !day}>
        Agregar
      </Button>
    </form>
  )
}
