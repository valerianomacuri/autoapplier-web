# 01 · Arquitectura (frontend)

## Stack

| Área | Elección |
|---|---|
| Build | Vite (plantilla `react-ts`) |
| UI | React 19 + TypeScript strict |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`), modo oscuro por `prefers-color-scheme` |
| Routing | `react-router` |
| Server state | `@tanstack/react-query` |
| Gráficos | `recharts` |
| Markdown en chat | `react-markdown` + `remark-gfm` |
| Iconos | `lucide-react` |
| Fechas | `date-fns` |
| Lint | ESLint de la plantilla de Vite (+ `eslint-plugin-react-hooks`) |

## Capas

```
src/
├── domain/                     # sin React, sin fetch
│   ├── entities/               # User, JobPosting, ApplicationDay, Interview, KnowledgeDocument,
│   │                           # Conversation, ChatMessage, EmailDraft, InterviewAnswer, Interrupt
│   ├── enums.ts                # Role, Modality, InterviewType, DocumentKind, DocumentStatus
│   ├── labels.ts               # etiquetas en español de cada enum
│   └── rules.ts                # isUpcoming(interview, now), validateEmailList, formatSalary, ...
├── application/                # sin React
│   ├── ports/                  # interfaces: AuthGateway, JobsRepository, ApplicationsRepository,
│   │                           # InterviewsRepository, DashboardRepository, KnowledgeRepository,
│   │                           # ChatGateway, EmailGateway, AdminRepository
│   └── use-cases/              # funciones puras que orquestan ports, p. ej.
│                               # sendChatMessage(chat, convId, text, handlers)
│                               # sendEmail(email, request) (genera Idempotency-Key)
├── infrastructure/
│   ├── http/
│   │   ├── httpClient.ts       # fetch con baseURL, Bearer, credentials:'include',
│   │   │                       # refresh automático en 401 (una vez, con mutex), errores tipados
│   │   ├── tokenStore.ts       # access token en memoria + suscriptores
│   │   └── apiError.ts         # ApiError {status, code, message, details, requestId}
│   ├── sse/sseClient.ts        # POST + ReadableStream → eventos tipados; AbortController
│   └── repositories/           # implementaciones de los ports contra la API
├── presentation/
│   ├── layouts/AppLayout.tsx   # sidebar + main (estilo ChatGPT)
│   ├── components/             # ui/ (Button, Input, Select, Modal, Badge, Table, Tabs,
│   │                           #   Combobox, ChipsInput, Spinner, EmptyState, Toast)
│   │                           # chat/, jobs/, applications/, interviews/, dashboard/, documents/
│   ├── pages/                  # LoginPage, AuthCallbackPage, ChatPage, JobsPage,
│   │                           # ApplicationsPage, InterviewsPage, DashboardPage,
│   │                           # DocumentsPage, AdminUsersPage, NotFoundPage
│   ├── queries/                # hooks de React Query por recurso + keys.ts
│   └── hooks/                  # useAuth, useChatStream, useAutoScroll, useMediaQuery
├── app/
│   ├── container.ts            # instancia repos de infrastructure → objeto `deps`
│   ├── DepsProvider.tsx        # contexto con `deps` (presentation consume ports, no fetch)
│   ├── router.tsx              # rutas + guards (RequireAuth, RequireRole)
│   └── main.tsx
└── index.css                   # @import "tailwindcss"; @theme tokens
```

Reglas: `domain` no importa nada; `application` solo `domain`; `infrastructure` implementa ports; `presentation` usa ports vía `useDeps()` y hooks de queries (nunca `fetch` directo). Añadir regla ESLint `no-restricted-imports` por carpeta para forzarlo.

## Variables de entorno

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Autenticación en el cliente

1. Al arrancar: `POST /auth/refresh` (cookie) → si 200 guarda `accessToken` en `tokenStore` y `user` en el contexto de auth; si 401 → `/login`.
2. `LoginPage`: botón "Continuar con Google" → `window.location.href = ${VITE_API_BASE_URL}/auth/google/login`.
3. `AuthCallbackPage` (`/auth/callback`): si hay `?error=` lo muestra; si no, hace refresh y navega a `/`.
4. `httpClient`: ante `401` intenta **un** refresh (compartido entre peticiones concurrentes) y reintenta; si falla → limpia sesión y `/login`.
5. Programar refresh silencioso a `expiresIn - 60 s`.
6. Logout: `POST /auth/logout` → limpia `tokenStore` y React Query cache → `/login`.

## Rutas

| Ruta | Página | Guard |
|---|---|---|
| `/login` | LoginPage | público |
| `/auth/callback` | AuthCallbackPage | público |
| `/` | ChatPage (nuevo chat) | auth |
| `/c/:conversationId` | ChatPage | auth |
| `/jobs` | JobsPage | auth |
| `/applications` | ApplicationsPage | auth |
| `/interviews` | InterviewsPage | auth |
| `/dashboard` | DashboardPage | auth |
| `/documents` | DocumentsPage | auth |
| `/admin/users` | AdminUsersPage | auth + `admin` |
