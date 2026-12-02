/** Línea de estado del run con animación shimmer (keyframes en index.css). */
export function StatusLine({ label }: { label: string }) {
  return (
    <p
      role="status"
      className="animate-shimmer bg-[linear-gradient(90deg,var(--color-text-muted)_30%,var(--color-text)_50%,var(--color-text-muted)_70%)] bg-[length:200%_100%] bg-clip-text text-sm text-transparent motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-text-muted"
    >
      {label}
    </p>
  )
}
