# 02 · UI y layout (inspirado en ChatGPT)

## Tokens de diseño (`src/index.css`, `@theme`)

| Token | Claro | Oscuro |
|---|---|---|
| `--color-sidebar` | `#f9f9f9` | `#171717` |
| `--color-surface` (main) | `#ffffff` | `#212121` |
| `--color-surface-2` (burbuja usuario, composer, cards) | `#f4f4f4` | `#303030` |
| `--color-border` | `#e5e5e5` | `#3a3a3a` |
| `--color-text` | `#0d0d0d` | `#ececec` |
| `--color-text-muted` | `#5d5d5d` | `#b4b4b4` |
| `--color-accent` (botón enviar, primario) | `#0d0d0d` | `#ffffff` (texto invertido) |
| `--color-danger` | `#dc2626` | `#f87171` |
| `--color-success` | `#16a34a` | `#4ade80` |

Tipografía: `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; 16 px en mensajes, 14 px en sidebar y tablas. Radios: `rounded-3xl` burbujas/composer, `rounded-xl` cards y modales, `rounded-lg` ítems de sidebar. Sombras mínimas; separación por color de superficie, no por bordes fuertes. Transiciones 150 ms.

## Layout general (`AppLayout`)

```
┌────────────┬──────────────────────────────────────────────┐
│ [≡]   [✎]  │  Auto-Applier                       (header) │
│            │                                              │
│ 💬 Chat    │                                              │
│ 💼 Posic.  │        contenido de la página                │
│ 📈 Aplic.  │        (chat: columna max-w-3xl centrada)    │
│ 🗓 Entrev. │                                              │
│ 📊 Dashb.  │                                              │
│ 📄 Docs    │                                              │
│ 🛡 Admin*  │                                              │
│ ─ Chats ─  │                                              │
│ Hoy        │                                              │
│  · Email…  │                                              │
│ Ayer       │                                              │
│  · …       │                                              │
│            │                                              │
│ (avatar)   │                                              │
│ Nombre ▾   │                                              │
└────────────┴──────────────────────────────────────────────┘
* solo admin. Iconos de lucide-react (los emojis son solo ilustrativos).
```

### Sidebar
- Ancho 260 px; colapsable con botón (estado recordado en memoria de la sesión); en < 768 px es un drawer sobre el contenido con overlay.
- Arriba: botón colapsar + botón "Nuevo chat" (icono lápiz) → `/`.
- Navegación de módulos (ítem activo con fondo `surface-2`).
- Sección "Chats": conversaciones agrupadas por **Hoy / Ayer / Últimos 7 días / Últimos 30 días / Anteriores** según `updatedAt`. Hover muestra botón `⋯` → "Renombrar" (inline) y "Eliminar" (confirmación). Scroll propio.
- Abajo: avatar + nombre; menú con email, rol, "Reconectar Gmail" (si `gmailConnected=false` aparece con punto de alerta) y "Cerrar sesión".

### Header
Mínimo: en móvil, botón para abrir el drawer; título de la conversación en el chat; título de la página en el resto.

## Patrones comunes
- **Vacío**: icono + frase + acción principal (p. ej. "Aún no tienes posiciones guardadas. Pega una job description en el chat.").
- **Carga**: skeletons con la forma del contenido.
- **Error**: banner con mensaje del `ApiError` + "Reintentar"; `requestId` en texto pequeño.
- **Toasts** abajo al centro para confirmaciones ("Guardado", "Email enviado").
- **Confirmaciones destructivas** en modal (eliminar).
- Tablas: cabecera `text-muted` 13 px, filas con hover `surface-2`, sin bordes verticales.
