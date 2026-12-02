import { useId, useState } from 'react'

export interface ComboboxOption {
  key: string
  label: string
}

interface ComboboxProps {
  value: string
  options: ComboboxOption[]
  placeholder?: string
  required?: boolean
  /** Texto libre escrito por el usuario. */
  onChangeText: (text: string) => void
  /** Opción elegida de la lista. */
  onSelect: (option: ComboboxOption) => void
  'aria-label'?: string
}

/** Input con lista filtrada; permite escribir un valor nuevo que no está en las opciones. */
export function Combobox({ value, options, placeholder, required, onChangeText, onSelect, ...rest }: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const needle = value.trim().toLowerCase()
  const filtered = options.filter((o) => o.label.toLowerCase().includes(needle)).slice(0, 8)

  return (
    <div className="relative">
      <input
        role="combobox"
        aria-expanded={open && filtered.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-label={rest['aria-label']}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted"
        value={value}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        onChange={(e) => {
          onChangeText(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation()
            setOpen(false)
          }
        }}
      />
      {open && filtered.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          {filtered.map((o) => (
            <li
              key={o.key}
              role="option"
              aria-selected={false}
              className="cursor-pointer rounded-md px-2 py-1.5 text-sm hover:bg-surface-2"
              // mouseDown (no click) para ejecutarse antes del blur del input
              onMouseDown={(e) => {
                e.preventDefault()
                onSelect(o)
                setOpen(false)
              }}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
