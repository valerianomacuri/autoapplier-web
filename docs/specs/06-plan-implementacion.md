# 06 · Plan de implementación (frontend)

Cada fase = una sesión de Claude Code. Requiere que la fase de backend indicada esté lista (o usa datos mock tipados en `infrastructure/repositories/mock/` mientras tanto, eliminándolos al conectar). Marca `[x]` al terminar.

## W0 · Esqueleto + layout `[x]` (backend: B0)
- `npm create vite@latest autoapplier-web -- --template react-ts`; Tailwind v4 con `@tailwindcss/vite`; alias `@/`; deps de `01-arquitectura.md`.
- Estructura de carpetas, `container.ts`, `DepsProvider`, router con todas las rutas (páginas placeholder), `AppLayout` con sidebar completa (sin datos), tokens de `02-ui-layout.md`, modo claro/oscuro, componentes `ui/` base.
- ESLint `no-restricted-imports` por capa.
- **Acepta:** navegación entre páginas, sidebar colapsable y drawer en móvil, build en verde.

## W1 · Auth `[x]` (backend: B1)
- `tokenStore`, `httpClient` con refresh en 401 + mutex, `apiError`, `AuthGateway`, `useAuth`, `LoginPage`, `AuthCallbackPage`, `RequireAuth`, `RequireRole`, menú de usuario y logout.
- **Acepta:** login con Google → vuelve a la app con nombre/avatar; recargar mantiene sesión; logout; un `user` no accede a `/admin/users`.

## W2 · Posiciones, Aplicaciones, Entrevistas `[x]` (backend: B2)
- Repos + queries + páginas según `04-modulos.md`.
- **Acepta:** criterios de esas tres secciones.

## W3 · Dashboard `[x]` (backend: B3)
- Según `05-dashboard.md`.

## W4 · Documentos `[x]` (backend: B4)
- Según `04-modulos.md` §Documentos.

## W5 · Chat `[x]` (backend: B5 + B6)
- `sseClient`, `ChatGateway`, `useChatStream` (reducer de eventos), lista de conversaciones en sidebar (agrupada, renombrar, eliminar), `ChatPage` vacía y con conversación, composer, render Markdown, línea de estado, `EmailComposerCard` con capacidades de Gmail, adjuntos y confirmación de envío, `SaveJobConfirmCard` con resume.
- **Acepta:** criterios de `03-chat.md`.

## W6 · Admin + pulido `[ ]` (backend: B7)
- `AdminUsersPage`; manejo de `429`/`409`/`502` con mensajes claros; "Reconectar Gmail"; revisión de accesibilidad (foco, aria-labels, contraste) y responsive en 360 px.
- **Acepta:** recorrido completo en móvil y desktop sin errores en consola.
