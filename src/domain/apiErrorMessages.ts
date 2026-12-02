function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

export interface ErrorInfo {
  message: string
  code: string | null
  status: number | null
  retryable: boolean
}

const byCode: Record<string, string> = {
  RATE_LIMITED: 'Demasiadas solicitudes. Espera unos segundos e inténtalo de nuevo.',
  LAST_ADMIN: 'No puedes quitar el rol de administrador ni desactivar al último administrador.',
  GMAIL_NOT_CONNECTED: 'Tu cuenta de Gmail no está conectada. Reconéctala para enviar emails.',
  CONVERSATION_BUSY: 'Ya hay una respuesta en curso en esta conversación.',
  NO_PENDING_INTERRUPT: 'Esta acción ya no está pendiente. Actualiza la conversación.',
  CONFLICT: 'La operación entra en conflicto con el estado actual. Actualiza e inténtalo de nuevo.',
  UPSTREAM_ERROR: 'Un servicio externo (OpenAI o Google) no respondió correctamente.',
}

/** Convierte cualquier error (ApiError por duck-typing, red…) en un mensaje claro en español. */
export function describeError(e: unknown): ErrorInfo {
  if (e instanceof Error && isRecord(e) && typeof e.status === 'number') {
    const status = e.status
    const code = typeof e.code === 'string' ? e.code : null
    const retryable = (isRecord(e.details) && e.details.retryable === true) || status === 429
    let message = (code && byCode[code]) || null
    if (!message && status === 429) message = byCode.RATE_LIMITED
    if (!message && status === 502) message = byCode.UPSTREAM_ERROR
    if (status === 502 && retryable) message = `${message ?? e.message} Puedes reintentar.`
    return { message: message ?? e.message, code, status, retryable }
  }
  if (e instanceof Error) return { message: e.message, code: null, status: null, retryable: false }
  return { message: 'Ocurrió un error inesperado.', code: null, status: null, retryable: false }
}

export function errorMessage(e: unknown): string {
  return describeError(e).message
}
