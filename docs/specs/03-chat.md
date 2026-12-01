# 03 · Chat con el agente

## Estados de la pantalla

**Vacío (ruta `/`)**: título centrado "¿A qué posición aplicamos hoy?", composer centrado debajo, y debajo un texto `text-muted`: "Pega una job description para generar tu email de aplicación, o pega preguntas de entrevista escritas." Si el usuario no tiene documentos `ready` → aviso con link a `/documents`: "Sube tu CV para respuestas personalizadas".

Al enviar el primer mensaje: `POST /chat/conversations` → `navigate('/c/:id', { replace: true })` → envío del mensaje.

**Conversación (`/c/:id`)**: `GET /chat/conversations/{id}/messages` → mensajes + `pendingInterrupt`. Columna `max-w-3xl` centrada; composer fijo abajo.

## Mensajes

| Rol | Render |
|---|---|
| user | alineado a la derecha, burbuja `surface-2 rounded-3xl px-5 py-2.5`, `max-w-[70%]`, texto plano con saltos de línea; JDs largas se recortan a 12 líneas con "Mostrar más" |
| assistant | ancho completo, sin burbuja, Markdown (`react-markdown` + GFM); debajo, las tarjetas de `artifacts` |

Indicador de estado durante el run: línea `text-muted` con animación shimmer mostrando el `label` del último evento `status` ("Analizando la job description…", "Buscando en tu CV…", "Redactando el email…", "Validando…").

## Composer

- `textarea` auto-ajustable (1 → máx. 200 px de alto, luego scroll), `rounded-3xl surface-2`.
- Placeholder: "Pega una job description o preguntas de entrevista…".
- `Enter` envía, `Shift+Enter` nueva línea; deshabilitado si vacío o > 30 000 caracteres (contador visible a partir de 25 000).
- Botón circular: flecha ↑ (enviar) / cuadrado ■ (detener, durante streaming → `AbortController.abort()`).
- Auto-scroll al fondo mientras llegan tokens **solo** si el usuario ya estaba abajo; si subió, botón flotante "↓".

## Streaming (`useChatStream`)

`sseClient` hace `POST` con `fetch` (no `EventSource`, porque necesita body y header `Authorization`), lee `response.body` con `TextDecoder`, separa eventos por `\n\n` y parsea `event:`/`data:`. Ignora comentarios `: ping`.

Reducer del mensaje en curso:

| Evento | Efecto |
|---|---|
| `run_started` | crea mensaje assistant vacío |
| `status` | actualiza la línea de estado |
| `token` | concatena `delta` al contenido |
| `email_draft` | adjunta `EmailComposerCard` al mensaje |
| `interview_answers` | (el markdown ya se mostró por tokens) guarda en `artifacts` |
| `interrupt` | muestra `SaveJobConfirmCard` |
| `job_saved` | toast "Posición guardada" + invalida query `jobs` |
| `error` | burbuja de error en el mensaje con botón "Reintentar" si `retryable` (reenvía el último mensaje del usuario) |
| `done` | fin; invalida `conversations` (para título/orden) |

Errores HTTP antes del stream: `409 CONVERSATION_BUSY` → toast; `401` → flujo de refresh del `httpClient`.

## `EmailComposerCard` (texto editable antes de enviar)

```
┌───────────────────────────────────────────────────────────┐
│ ✉  Email para: Backend Engineer · Acme                    │
│ Para:    [recruiter@acme.com ×] [+]                       │
│ Asunto:  [Application – Backend Engineer – Ana Pérez   ]  │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ Hola equipo de Acme, …  (textarea editable, autosize) │ │
│ └───────────────────────────────────────────────────────┘ │
│ Adjuntar PDF: [☑ CV_Ana_Perez.pdf (210 KB)] [☐ …]         │
│                    [Abrir borrador en Gmail] [Enviar ▶]   │
└───────────────────────────────────────────────────────────┘
```

- Campos inicializados desde `EmailDraft`; estado local editable (se mantiene mientras la conversación esté abierta).
- `Para`: chips con validación de email (1–5). Si `to` viene vacío, el campo queda vacío y "Enviar" deshabilitado hasta completarlo.
- Sección **Adjuntar PDF** visible solo si `GET /email/capabilities` → `supportsAttachments`; lista los `KnowledgeDocument` con `mimeType=application/pdf` y `status=ready`; muestra tamaño total y bloquea si > `maxAttachmentMb`.
- Si `gmailConnected=false`: los botones se sustituyen por un aviso "Conecta tu Gmail para enviar" + botón "Conectar" (repite login de Google).
- **Abrir borrador en Gmail** → `POST /email/drafts` → `window.open(viewUrl, "_blank", "noopener")`. Abrir la ventana **en el mismo handler del click** (primero `const w = window.open("about:blank")`, luego asignar `w.location = viewUrl`) para evitar el bloqueo de popups.
- **Enviar** → modal "¿Enviar este email a X destinatario(s)?" con resumen (asunto, destinatarios, adjuntos) → `POST /email/send` con `Idempotency-Key` (UUID generado al abrir el modal; se regenera si el contenido cambia). El body incluye `conversationId` y `messageId` del mensaje del asistente. Éxito → la tarjeta pasa a estado "Enviado ✓ {hora}" y queda en solo lectura (también al recargar, vía `artifacts.emailSent`). Error `retryable` → mantiene el contenido y muestra "Reintentar" (con la **misma** key).

## `SaveJobConfirmCard` (Human-in-the-Loop)

```
┌───────────────────────────────────────────────────────────┐
│ 💼 ¿Guardar esta posición en tu tabla?                    │
│ ⚠ Parece duplicada de "Backend Engineer · Acme" (ver)     │  ← si duplicateOf
│ Compañía [Acme        ]   Posición [Backend Engineer   ]  │
│ Tecnologías [Python ×][FastAPI ×][Postgres ×][+]          │
│ Modalidad [Remota ▾]  Ubicación [LatAm]  Seniority [Sr]   │
│ Salario  [USD 4-5k/mes (texto)]  mín [4000] máx [5000]    │
│          moneda [USD] periodo [mes ▾]                     │
│ Email de contacto [recruiter@acme.com]  URL [https://…]   │
│                               [No guardar] [Guardar ✓]    │
└───────────────────────────────────────────────────────────┘
```

- Formulario prellenado con `payload.job`; validación local (compañía y posición requeridas, `min ≤ max`, email/URL válidos).
- "Guardar" → `POST /chat/conversations/{id}/resume` `{interruptId, decision:"approve", edits}` (solo campos cambiados) — es SSE; se consume con el mismo `useChatStream`.
- "No guardar" → `decision:"reject"`.
- Tras resolver, la tarjeta se colapsa a una línea: "Posición guardada · Ver en Posiciones" o "No guardada".
- Si se recarga la página y hay `pendingInterrupt`, la tarjeta aparece al final de la conversación.

## Criterios de aceptación

- Flujo completo JD → tokens en vivo → tarjeta de email editable → tarjeta HITL → guardar → aparece en `/jobs`.
- Detener a mitad del stream deja el mensaje parcial y permite enviar otro.
- Recargar con interrupt pendiente lo muestra; recargar tras enviar un email muestra el email (como artefacto) en el historial.
- "Abrir borrador en Gmail" abre una pestaña nueva con el borrador; "Enviar" pide confirmación y no envía dos veces con doble click.
