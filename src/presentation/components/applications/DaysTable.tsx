import { errorMessage } from '@/domain/apiErrorMessages'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { ApplicationDay } from '@/domain/entities/ApplicationDay'
import { parseDay } from '@/domain/rules'
import { ConfirmDialog } from '@/presentation/components/ui/ConfirmDialog'
import { Input } from '@/presentation/components/ui/Input'
import { Table, TBody, Td, Th, THead, Tr } from '@/presentation/components/ui/Table'
import { useToast } from '@/presentation/components/ui/Toast'
import { useRemoveDay, useSetDay } from '@/presentation/queries/useApplications'

function CountCell({ row, editing, onDone }: { row: ApplicationDay; editing: boolean; onDone: () => void }) {
  const toast = useToast()
  const setDay = useSetDay()
  const [value, setValue] = useState(String(row.count))

  function save() {
    const count = Number(value)
    if (!Number.isInteger(count) || count < 0 || count > 1000) {
      toast('La cantidad debe estar entre 0 y 1000')
      return
    }
    if (count === row.count) return onDone()
    setDay.mutate(
      { day: row.day, count },
      { onSuccess: onDone, onError: (e) => toast(errorMessage(e)) },
    )
  }

  if (!editing) return <span className="tabular-nums">{row.count}</span>
  return (
    <Input
      type="number"
      min={0}
      max={1000}
      autoFocus
      aria-label={`Aplicaciones del ${row.day}`}
      className="w-24"
      value={value}
      disabled={setDay.isPending}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') save()
        if (e.key === 'Escape') {
          e.stopPropagation()
          onDone()
        }
      }}
    />
  )
}

export function DaysTable({ days }: { days: ApplicationDay[] }) {
  const toast = useToast()
  const remove = useRemoveDay()
  const [editingDay, setEditingDay] = useState<string | null>(null)
  const [deletingDay, setDeletingDay] = useState<string | null>(null)

  return (
    <>
      <Table>
        <THead>
          <tr>
            <Th>Día</Th>
            <Th>Aplicaciones</Th>
            <Th className="w-24">
              <span className="sr-only">Acciones</span>
            </Th>
          </tr>
        </THead>
        <TBody>
          {days.map((row) => {
            const label = format(parseDay(row.day), 'EEE d MMM yyyy', { locale: es })
            return (
              <Tr key={row.day}>
                <Td>{label}</Td>
                <Td>
                  <CountCell row={row} editing={editingDay === row.day} onDone={() => setEditingDay(null)} />
                </Td>
                <Td>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      aria-label={`Editar ${label}`}
                      onClick={() => setEditingDay(row.day)}
                      className="rounded-lg p-1.5 text-text-muted hover:bg-surface hover:text-text"
                    >
                      <Pencil aria-hidden className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${label}`}
                      onClick={() => setDeletingDay(row.day)}
                      className="rounded-lg p-1.5 text-text-muted hover:bg-surface hover:text-danger"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </button>
                  </div>
                </Td>
              </Tr>
            )
          })}
        </TBody>
      </Table>
      <ConfirmDialog
        open={deletingDay !== null}
        title="Eliminar registro"
        message="Se borrará el conteo de este día."
        busy={remove.isPending}
        onCancel={() => setDeletingDay(null)}
        onConfirm={() => {
          if (!deletingDay) return
          remove.mutate(deletingDay, {
            onSuccess: () => {
              toast('Registro eliminado')
              setDeletingDay(null)
            },
            onError: (e) => {
              toast(errorMessage(e))
              setDeletingDay(null)
            },
          })
        }}
      />
    </>
  )
}
