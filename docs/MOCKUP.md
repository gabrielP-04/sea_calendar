# SEA Shared Calendar — Valoración y Diseño (MVP)

## 1. Valoración general

| Aspecto | Valoración |
|---|---|
| Ambito | Ajustado y realista para un hackathon MVP |
| Complejidad técnica | Media-baja: CRUD simple, sin auth, un solo recurso (evento) |
| Riesgo principal | Infraestructura AWS (SAM + DynamoDB + Amplify) consume más tiempo que el código en sí |
| Estimación total | 2-3 días de desarrollo para un equipo pequeño |

### Puntos fuertes de la spec
- Requisitos funcionales claros y numerados, sin ambigüedad.
- Stack moderno y bien delimitado (React/Vite/Tailwind + Lambda + DynamoDB).
- Sin autenticación: elimina el mayor foco de complejidad.

### Puntos de atención
1. **FullCalendar + React 18**: la versión `@fullcalendar/react` v6 funciona bien, pero hay que envolverlo con `useRef` para los botones prev/next/Today. Planificarlo desde el inicio.
2. **DynamoDB sin índice de fecha**: consultas "dame eventos del mes X" necesitan un patrón de acceso definido. Propuesta abajo (clave de partición por mes).
3. **CORS**: API Gateway HTTP API + Lambda; hay que devolver cabeceras CORS en cada respuesta o el frontend fallará. Error clásico de hackathon.
4. **Colores por club**: mantener el mapeo club→color solo en el frontend (config estática), no en la base de datos.
5. **Fechas**: guardar ISO 8601 UTC en DynamoDB; convertir a local solo para mostrar.

## 2. Modelo de datos (DynamoDB)

Tabla `Events`, clave simple (pay-per-request, sin GSI):

| Atributo | Tipo | Notas |
|---|---|---|
| `id` | S (uuid) | Partition key |
| `title` | S | Requerido |
| `club` | S | `UCM` \| `UPM` \| `UC3M` \| `OTHER` |
| `description` | S | Opcional |
| `location` | S | Opcional |
| `category` | S | Opcional (ej. `workshop`, `talk`, `networking`) |
| `startDateTime` | S (ISO) | Requerido |
| `endDateTime` | S (ISO) | Requerido |

Patrón de acceso: **Scan con filtro por rango de fechas** es aceptable en un MVP con pocos cientos de eventos. Si se espera volumen, añadir `monthKey` (ej. `2026-01`) como partition key y `startDateTime` como sort key.

## 3. API REST (API Gateway HTTP API → Lambda)

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/events?from=2026-01-01&to=2026-01-31` | Lista de eventos en rango (opcional `club=UCM`) |
| `POST` | `/events` | Crear evento (valida en Lambda) |
| `PUT` | `/events/{id}` | Editar evento |
| `DELETE` | `/events/{id}` | Borrar evento |

- Validación duplicada: en el formulario (UX) y en Lambda (seguridad mínima).
- Todas las respuestas incluyen `Access-Control-Allow-Origin: *` (o el dominio de Amplify).
- Lambda monolítica con un `switch` por método http (un solo despliegue SAM, más rápido de iterar que 4 funciones).

## 4. Estructura del repositorio

```
sea_calendar/
├── frontend/               # React + Vite + TS + Tailwind + shadcn/ui
│   ├── src/
│   │   ├── components/
│   │   │   ├── CalendarView.tsx      # FullCalendar + toolbar (prev/next/hoy)
│   │   │   ├── ClubFilter.tsx        # Chips de club con colores
│   │   │   ├── EventDialog.tsx       # Modal detalle (shadcn Dialog)
│   │   │   └── EventFormDialog.tsx    # Crear/editar (mismo formulario)
│   │   ├── lib/
│   │   │   ├── api.ts                # Cliente REST
│   │   │   ├── types.ts              # Event, Club
│   │   │   └── clubs.ts              # Config estática de clubes y colores
│   │   └── App.tsx
├── backend/                # SAM
│   ├── template.yaml        # Table, Lambda, HttpApi, outputs
│   └── src/
│       ├── app.ts           # Handler principal (router por método)
│       ├── events.ts        # CRUD + validación
│       └── dynamo.ts        # Client AWS SDK v3
└── docs/
```

## 5. Paleta de clubes

| Club | Color | Hex |
|---|---|---|
| UCM | Azul | `#2563eb` |
| UPM | Verde | `#16a34a` |
| UC3M | Naranja | `#ea580c` |
| Other | Violeta | `#7c3aed` |

## 6. Plan de trabajo sugerido

1. **Skeleton frontend** con Vite + Tailwind + shadcn, calendario con datos mock (2-3h).
2. **Backend SAM local** (`sam local start-api`) con CRUD en DynamoDB local o real (4-6h).
3. **Conexión** frontend↔backend, filtrado, detalle, formularios (3-4h).
4. **Pulido UX**: confirmación de borrado, estados de carga, responsive (2h).
5. **Despliegue**: `sam deploy` + Amplify (2h).

## 7. Mockup

Ver `mockup.html` (abrir en navegador). Estructura de pantalla única:

- **Header**: logo SEA + botón "Nuevo evento" (primario, derecha).
- **Barra lateral izquierda**: filtros por club (checkboxes con chips de color) + botón "Limpiar filtros".
- **Zona principal**: toolbar (‹ Hoy › + nombre del mes) y rejilla mensual FullCalendar con eventos coloreados por club.
- **Modales**: detalle de evento (con botones Editar/Eliminar), formulario crear/editar, confirmación de borrado.
