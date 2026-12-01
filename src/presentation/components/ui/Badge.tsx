import type { ReactNode } from 'react'

type Tone = 'neutral' | 'success' | 'danger'

const tones: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-text-muted',
  success: 'bg-surface-2 text-success',
  danger: 'bg-surface-2 text-danger',
}

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
}
