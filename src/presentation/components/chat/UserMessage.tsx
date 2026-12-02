import { useState } from 'react'

const MAX_LINES = 12

/** Burbuja del usuario: texto plano; JDs largas se recortan a 12 líneas con "Mostrar más". */
export function UserMessage({ content }: { content: string }) {
  const [expanded, setExpanded] = useState(false)
  const lines = content.split('\n')
  const long = lines.length > MAX_LINES
  const shown = long && !expanded ? lines.slice(0, MAX_LINES).join('\n') : content

  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] rounded-3xl bg-surface-2 px-5 py-2.5 sm:max-w-[70%]">
        <p className="break-words whitespace-pre-wrap">{shown}</p>
        {long && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-1 text-sm text-text-muted underline"
          >
            {expanded ? 'Mostrar menos' : 'Mostrar más'}
          </button>
        )}
      </div>
    </div>
  )
}
