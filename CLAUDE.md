# autoapplier-web — Instrucciones para Claude Code

Frontend del Auto-Applier (React + TypeScript + Vite + Tailwind). Specs en `docs/specs/`. El contrato con el backend está en `docs/specs/api-contract.md` (copia del de `autoapplier-api`). **Léelos antes de cada fase.**

## Reglas de oro

1. **Alcance cerrado.** Solo lo descrito en `docs/specs/`. Ideas extra → `docs/specs/backlog.md`.
2. **Arquitectura limpia** (`01-arquitectura.md`): `domain` (tipos y reglas puras) ← `application` (ports + casos de uso, sin React ni fetch) ← `infrastructure` (HTTP, SSE, token store) ← `presentation` (React). `app/` es la composition root.
3. **UI inspirada en ChatGPT** (`02-ui-layout.md`): sidebar oscura, columna central `max-w-3xl`, composer redondeado. No copiar logos ni marcas de OpenAI.
4. Nunca guardar el access token en `localStorage`/`sessionStorage`: solo en memoria. El refresh vive en cookie HttpOnly del backend.
5. Ningún envío de email sin acción explícita del usuario + modal de confirmación.

## Comandos

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # tsc -b && vite build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
```

## Convenciones

- TypeScript `strict: true`, sin `any` (usar `unknown` + narrowing). Alias `@/` → `src/`.
- Componentes funcionales, un componente por archivo, `PascalCase.tsx`; hooks `useXxx.ts`.
- Estado de servidor con TanStack Query (claves en `presentation/queries/keys.ts`); estado de UI local con `useState`/`useReducer`. Sin Redux.
- Estilos solo con Tailwind (tokens en `src/index.css` con `@theme`). Sin CSS modules ni styled-components.
- Textos de la UI en español.
- Fechas: `Intl.DateTimeFormat` y `date-fns`; enviar siempre ISO con zona; mandar `tz` del navegador (`Intl.DateTimeFormat().resolvedOptions().timeZone`) al dashboard.
- Accesibilidad: botones con `aria-label` cuando solo tienen icono; foco visible; modales con trap de foco y `Esc`.

## Definición de terminado (cada fase)

- [ ] `npm run typecheck`, `npm run lint` y `npm run build` sin errores
- [ ] Llamadas HTTP coinciden con `docs/specs/api-contract.md`
- [ ] Estados de carga, vacío y error implementados en cada vista nueva
- [ ] Responsive (≥ 360 px) y modo claro/oscuro
- [ ] Criterios de aceptación de la fase cumplidos
