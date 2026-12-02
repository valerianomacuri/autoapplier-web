import { X } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'

interface ChipsInputProps {
  value: string[]
  onChange: (value: string[]) => void
  label: string
  placeholder?: string
  max?: number
  /** Devuelve true si el texto es aceptable como chip. */
  validate?: (text: string) => boolean
  disabled?: boolean
}

/** Lista de chips editable: Enter, coma o blur añaden; Backspace en vacío borra el último. */
export function ChipsInput({ value, onChange, label, placeholder, max, validate, disabled }: ChipsInputProps) {
  const [draft, setDraft] = useState('')
  const [invalid, setInvalid] = useState(false)

  const commit = () => {
    const text = draft.trim().replace(/,$/, '')
    if (!text) return
    if (validate && !validate(text)) {
      setInvalid(true)
      return
    }
    if (!value.includes(text) && (max === undefined || value.length < max)) onChange([...value, text])
    setDraft('')
    setInvalid(false)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commit()
    } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 rounded-lg border bg-surface px-2 py-1.5 ${invalid ? 'border-danger' : 'border-border'}`}
    >
      {value.map((chip) => (
        <span key={chip} className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-0.5 text-sm">
          {chip}
          {!disabled && (
            <button
              type="button"
              aria-label={`Quitar ${chip}`}
              onClick={() => onChange(value.filter((c) => c !== chip))}
              className="rounded text-text-muted hover:text-text"
            >
              <X aria-hidden className="size-3" />
            </button>
          )}
        </span>
      ))}
      {!disabled && (max === undefined || value.length < max) && (
        <input
          aria-label={label}
          aria-invalid={invalid}
          value={draft}
          placeholder={value.length === 0 ? placeholder : undefined}
          onChange={(e) => {
            setDraft(e.target.value)
            setInvalid(false)
          }}
          onKeyDown={onKeyDown}
          onBlur={commit}
          className="min-w-24 flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-text-muted"
        />
      )}
    </div>
  )
}
