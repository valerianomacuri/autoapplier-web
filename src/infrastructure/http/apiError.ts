export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: unknown
  readonly requestId: string | null

  constructor(status: number, code: string, message: string, details: unknown = {}, requestId: string | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
    this.requestId = requestId
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

/** Convierte una respuesta no-OK en ApiError según el formato `{ error: { code, message, details, requestId } }`. */
export async function parseApiError(res: Response): Promise<ApiError> {
  let body: unknown
  try {
    body = await res.json()
  } catch {
    body = null
  }
  const err = isRecord(body) && isRecord(body.error) ? body.error : null
  return new ApiError(
    res.status,
    typeof err?.code === 'string' ? err.code : 'UNKNOWN_ERROR',
    typeof err?.message === 'string' ? err.message : 'Ocurrió un error inesperado.',
    err?.details ?? {},
    typeof err?.requestId === 'string' ? err.requestId : null,
  )
}
