# 05 · Dashboard (`/dashboard`)

Fuente: `GET /dashboard/summary?tz=` y `GET /dashboard/series?...&tz=` (definiciones exactas en `api-contract.md` y en `autoapplier-api/docs/specs/02-dominio-y-datos.md` §Métricas). `tz` = zona del navegador. Gráficos con Recharts, colores de los tokens del tema, tooltips con valor exacto, ejes con fechas cortas en español.

## Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│ KPIs (grid 2 cols móvil · 4 cols desktop)                            │
│ [Aplicaciones totales] [Aplic. últimos 7/30/90 d] [Entrevistas esta  │
│  semana] [Entrevistas totales]                                        │
│ [Próximas entrevistas (n)] [Siguiente entrevista: Acme · System      │
│  design · mar 2 dic 10:30 · en 2 días]  [Aplic. hoy] [Prom./día 7d]   │
├──────────────────────────────────────────────────────────────────────┤
│ Aplicaciones                       [Día|Semana|Mes]  [7|30|90 días]  │
│ ▁▃▅▂▇▆▃  (barras)                                                    │
├───────────────────────────────────┬──────────────────────────────────┤
│ Entrevistas por tipo (barras      │ Entrevistas    [Día|Semana|Mes]  │
│ horizontales, 7 tipos, incl. 0)   │                [7|30|90 días]    │
└───────────────────────────────────┴──────────────────────────────────┘
```

## KPIs

| Tarjeta | Valor | Detalle |
|---|---|---|
| Aplicaciones totales | `applications.total` | — |
| Aplicaciones recientes | selector interno 7/30/90 → `last_7d`/`last_30d`/`last_90d` | subtítulo "esta semana: X · este mes: Y" |
| Aplicaciones hoy | `applications.today` | link a `/applications` |
| Promedio por día | `avg_per_day_7d` | subtítulo "30 d: Z" |
| Entrevistas esta semana | `interviews.this_week` | — |
| Entrevistas totales | `interviews.total` | subtítulo "últimos 7 d: A · 30 d: B" |
| Próximas entrevistas | `interviews.upcoming_count` | link a `/interviews` |
| Siguiente entrevista | `interviews.next` | compañía, tipo, fecha/hora y cuenta regresiva ("en 2 días 4 h"); "Sin entrevistas próximas" si `null` |

## Gráficos

| Gráfico | Serie | Controles |
|---|---|---|
| Aplicaciones | `metric=applications` | granularidad Día/Semana/Mes; rango 7/30/90 días (en Mes, rango 90/365) |
| Entrevistas | `metric=interviews` | igual que aplicaciones |
| Entrevistas por tipo | `summary.interviews.by_type` | — (barras horizontales ordenadas desc, etiquetas en español) |

Combinaciones válidas de granularidad/rango (las demás se deshabilitan en el selector): Día → 7/30/90 · Semana → 30/90 · Mes → 90/365.

## Comportamiento

- Carga con skeletons por tarjeta/gráfico; error por bloque (no rompe todo el dashboard).
- Refetch al volver a la pestaña (`refetchOnWindowFocus`) y al invalidar `applications`/`interviews` desde otras páginas.
- Estado vacío (sin datos): KPIs en 0 y gráficos con mensaje "Aún no hay datos" + CTA a Aplicaciones/Entrevistas.

## Criterios de aceptación

- Los números coinciden con los datos creados en Aplicaciones/Entrevistas (prueba manual con un set conocido).
- Cambiar granularidad/rango refetchea solo ese gráfico.
- "Siguiente entrevista" se actualiza tras crear una entrevista más cercana.
