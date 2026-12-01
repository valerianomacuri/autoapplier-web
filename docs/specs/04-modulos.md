# 04 · Módulos: Posiciones, Aplicaciones, Entrevistas, Documentos, Admin

## Posiciones (`/jobs`)

**Tabla** (paginación de 25, orden por defecto `createdAt desc`):

| Columna | Contenido |
|---|---|
| Compañía | texto, ordenable |
| Posición | texto, ordenable |
| Tecnologías | chips (máx. 4 visibles + "+n") |
| Modalidad | badge: Remota / Híbrida / Presencial / — |
| Salario | `salary.raw` o formateado con `formatSalary` (`USD 4.000–5.000 / mes`); "—" si no hay |
| Ubicación | texto |
| Guardada | fecha relativa ("hace 3 días"), ordenable |

- Barra superior: buscador (`q`, debounce 300 ms) + filtro de modalidad.
- Click en fila → panel lateral derecho (drawer 480 px) con todos los campos **editables** (mismo formulario que `SaveJobConfirmCard`), link a la URL, `rawDescription` en bloque colapsable, botones "Guardar cambios" (`PATCH`) y "Eliminar" (confirmación → `DELETE`).
- Vacío: "Aún no tienes posiciones guardadas. Pega una job description en el chat." + botón "Ir al chat".

## Aplicaciones (`/applications`)

```
┌───────────────────────────────────────────────┐
│  Hoy  ·  lun 30 nov                            │
│  ┌─────┐                                       │
│  │  7  │   [ +1 ]                               │
│  └─────┘                                       │
│  Fecha [2026-11-30 📅]  Cantidad [ 2 ]  [Agregar] │
├───────────────────────────────────────────────┤
│  Día                     Aplicaciones           │
│  lun 30 nov 2026         7        [✎] [🗑]       │
│  dom 29 nov 2026         3        [✎] [🗑]       │
│  …                                              │
└───────────────────────────────────────────────┘
```

- **+1**: `POST /applications/days/add {day: hoy (zona del navegador), amount: 1}` con actualización optimista.
- **Agregar**: fecha (por defecto hoy, no se permiten fechas futuras) + cantidad (1–100, por defecto 1).
- **Editar**: el número pasa a input inline → `PUT /applications/days/{day} {count}`; `Enter` guarda, `Esc` cancela.
- **Eliminar**: confirmación → `DELETE`.
- Lista día por día (solo días con registro), orden desc, carga los últimos 90 días + botón "Cargar más" (amplía `from` otros 90).

## Entrevistas (`/interviews`)

- Tabs: **Próximas** (asc) · **Pasadas** (desc) · **Todas**. Filtro por tipo.
- Botón "Nueva entrevista" → modal con formulario:

| Campo | Control | Reglas |
|---|---|---|
| Compañía | `Combobox`: opciones = posiciones guardadas ("Acme — Backend Engineer") y compañías de `/jobs/companies`; permite escribir una nueva | requerido |
| Fecha | `input type=date` | requerido; pasada o futura (las pasadas son solo para registro) |
| Hora | `input type=time` | requerido |
| Tipo | `Select` | HR · Teórica técnica · Live coding · Defensa de take-home challenge · System design · Algoritmos · Cultural |
| URL de la job description | `input type=url` | opcional; se autocompleta si se eligió una posición guardada con URL |

  Al elegir una posición guardada: se envía `jobPostingId` y se prellenan compañía y URL. `scheduledAt` = fecha+hora en la zona del navegador → ISO con offset.
- Lista como tarjetas: fecha y hora ("mar 2 dic · 10:30 · en 2 días" / "hace 5 días"), compañía, badge de tipo (un color por tipo), link "Ver JD" si hay URL, y "Ver posición" si tiene `jobPostingId`. Acciones editar (mismo modal) y eliminar.
- Vacío por tab con CTA "Nueva entrevista".

## Documentos (`/documents`)

- Zona de carga (drag & drop + botón) con selector obligatorio de tipo: **CV · Proyectos · Experiencia · Otro**. Acepta PDF, DOCX, MD, TXT; tamaño máx. del backend (validar también en cliente).
- Lista: nombre, tipo, tamaño, fecha, badge de estado (Pendiente / Procesando (spinner) / Listo · N fragmentos / Error + mensaje). Polling cada 2 s (`refetchInterval`) mientras alguno esté pendiente o procesando.
- Eliminar con confirmación ("El agente dejará de usar este documento").
- Texto de ayuda: "El agente usa estos documentos para personalizar tus emails y respuestas. Incluye tu CV, proyectos y logros con cifras concretas."

## Admin · Usuarios (`/admin/users`, solo rol `admin`)

- Tabla: avatar + nombre, email, rol (`Select` user/admin), activo (switch), fecha de alta.
- Cambios → `PATCH /admin/users/{id}`; error `LAST_ADMIN` → toast explicativo.
- El ítem "Admin" del sidebar y la ruta solo existen para `role=admin` (el backend también lo bloquea).

## Criterios de aceptación

- Posiciones: buscar, filtrar, ordenar, editar y eliminar funcionan contra la API; vacío/carga/error.
- Aplicaciones: +1 y "Agregar 2" a una fecha pasada suman correctamente; editar a 0 y eliminar funcionan.
- Entrevistas: crear con compañía nueva y con posición guardada (autocompleta URL); aparecen en la tab correcta según la hora actual.
- Documentos: subir un PDF pasa de Pendiente → Listo sin recargar.
- Admin: un `user` no ve el ítem ni puede abrir la ruta.
