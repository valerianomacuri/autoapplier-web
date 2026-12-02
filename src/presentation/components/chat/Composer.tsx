import { ArrowUp, Square } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { COUNTER_FROM_CHARS, MAX_MESSAGE_CHARS } from '@/domain/rules'

interface ComposerProps {
  running: boolean
  onSend: (text: string) => void
  onStop: () => void
  autoFocus?: boolean
}

const MAX_HEIGHT_PX = 200

export function Composer({ running, onSend, onStop, autoFocus }: ComposerProps) {
  const [text, setText] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)

  // Auto-ajuste de altura: 1 línea → 200 px, luego scroll.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT_PX)}px`
  }, [text])

  const tooLong = text.length > MAX_MESSAGE_CHARS
  const canSend = !running && text.trim().length > 0 && !tooLong

  const submit = () => {
    if (!canSend) return
    onSend(text.trim())
    setText('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="w-full">
      <div className="flex items-end gap-2 rounded-3xl bg-surface-2 py-2 pr-2 pl-5">
        <textarea
          ref={ref}
          value={text}
          rows={1}
          autoFocus={autoFocus}
          aria-label="Mensaje"
          placeholder="Pega una job description o preguntas de entrevista…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          className="max-h-[200px] min-h-6 flex-1 resize-none self-center bg-transparent text-base leading-6 outline-none placeholder:text-text-muted"
        />
        {running ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Detener respuesta"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg transition hover:opacity-90"
          >
            <Square aria-hidden className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={!canSend}
            aria-label="Enviar mensaje"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowUp aria-hidden className="size-5" />
          </button>
        )}
      </div>
      {text.length >= COUNTER_FROM_CHARS && (
        <p className={`mt-1 pr-3 text-right text-xs ${tooLong ? 'text-danger' : 'text-text-muted'}`} aria-live="polite">
          {text.length.toLocaleString('es')} / {MAX_MESSAGE_CHARS.toLocaleString('es')}
        </p>
      )}
    </div>
  )
}
