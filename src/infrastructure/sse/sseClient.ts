import type { ChatStreamEvent } from '@/domain/entities/Chat'
import type { HttpClient } from '../http/httpClient'

const EVENT_TYPES: ReadonlySet<string> = new Set([
  'run_started',
  'status',
  'token',
  'email_draft',
  'interview_answers',
  'interrupt',
  'job_saved',
  'error',
  'done',
])

interface RawEvent {
  event: string
  data: string
}

/** Parsea un bloque SSE (`event:`/`data:`); devuelve null para comentarios (`: ping`) o bloques vacíos. */
export function parseSseBlock(block: string): RawEvent | null {
  let event = 'message'
  const data: string[] = []
  for (const line of block.split('\n')) {
    if (line === '' || line.startsWith(':')) continue
    const idx = line.indexOf(':')
    const field = idx === -1 ? line : line.slice(0, idx)
    const value = idx === -1 ? '' : line.slice(idx + 1).replace(/^ /, '')
    if (field === 'event') event = value
    else if (field === 'data') data.push(value)
  }
  return data.length === 0 ? null : { event, data: data.join('\n') }
}

function toChatEvent(raw: RawEvent): ChatStreamEvent | null {
  if (!EVENT_TYPES.has(raw.event)) return null
  try {
    // El servidor sigue el contrato de api-contract.md; el tipo de evento ya se validó arriba.
    return { type: raw.event, data: JSON.parse(raw.data) as unknown } as ChatStreamEvent
  } catch {
    return null
  }
}

/** POST + ReadableStream → eventos tipados. Cancelar con el AbortSignal enviado en la petición. */
export async function* postSse(
  http: HttpClient,
  path: string,
  body: unknown,
  signal: AbortSignal,
): AsyncGenerator<ChatStreamEvent> {
  const res = await http.stream(path, { body, signal })
  if (!res.body) return
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      // Normaliza CRLF para separar siempre por "\n\n".
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n')
      let sep: number
      while ((sep = buffer.indexOf('\n\n')) !== -1) {
        const raw = parseSseBlock(buffer.slice(0, sep))
        buffer = buffer.slice(sep + 2)
        const event = raw && toChatEvent(raw)
        if (event) yield event
      }
    }
    const tail = parseSseBlock(buffer)
    const event = tail && toChatEvent(tail)
    if (event) yield event
  } finally {
    // Libera la conexión si el consumidor abandona el iterador (stop del usuario).
    await reader.cancel().catch(() => undefined)
  }
}
