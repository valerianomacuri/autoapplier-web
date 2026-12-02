interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
}

export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50 ${checked ? 'bg-success' : 'bg-border'}`}
    >
      <span
        aria-hidden
        className={`inline-block size-4 rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : 'translate-x-1'}`}
      />
    </button>
  )
}
