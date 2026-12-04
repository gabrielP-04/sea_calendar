# sea-calendar

## Cómo ejecutar el proyecto

### Requisitos

- Node.js y npm instalados.

### Frontend (modo local con datos mock)

```bash
cd frontend
npm install
npm run dev
```

Vite mostrará la URL local en la terminal (normalmente `http://localhost:5173`). Para usar los datos mock, deja `VITE_API_URL` vacío; puedes copiar `frontend/.env.example` a `frontend/.env` si necesitas configurar esta variable.

### Comandos disponibles

Desde `frontend/`:

```bash
npm run dev      # servidor de desarrollo
npm run build    # comprobación TypeScript y compilación de producción
npm run preview  # sirve localmente la compilación
npm run lint     # ejecuta Oxlint
```

El directorio `backend/` todavía no tiene scripts de ejecución configurados. Para usar una API, define `VITE_API_URL` con la URL base del backend.

---

## 1. Descripción General

Aplicación web llamada **sea-calendar** para la Spanish Entrepreneurship Association (SEA).

SEA está formada por varios clubs de emprendimiento universitario. El objetivo de esta aplicación es centralizar los eventos de todos los clubs en un único calendario compartido.

Los usuarios podrán:
- Ver eventos de todos los clubs de SEA.
- Filtrar eventos por club.
- Navegar entre meses.
- Ver el detalle de un evento.
- Crear, editar y eliminar eventos.

La aplicación debe priorizar la simplicidad, la usabilidad y una experiencia de usuario cuidada.

Este es un MVP para un hackathon. Evitar complejidad innecesaria.

## 2. Alcance y Restricciones

### Dentro del alcance
- Vista de calendario mensual.
- Navegación entre meses.
- Calendario global con eventos de todos los clubs.
- Filtrado por club.
- Distinción visual entre clubs mediante colores.
- Detalle de eventos.
- Creación de eventos.
- Edición de eventos.
- Eliminación de eventos.
- Almacenamiento persistente en AWS DynamoDB.
- API REST conectada al frontend.

### Fuera del alcance
- Registro e inicio de sesión de usuarios.
- Gestión de usuarios.
- Roles y permisos.
- Autorización y seguridad multi-tenant.
- Inscripción a eventos y gestión de asistentes.
- Notificaciones y recordatorios.
- Integración con Google Calendar.
- Funcionalidad de pagos.
- Chat o mensajería.

No hay autenticación en este MVP. Todos los endpoints CRUD son accesibles sin login. Esta es una simplificación deliberada para el hackathon y no debe considerarse apta para producción.

## 3. Estructura del Proyecto

```
sea-shared-calendar/
│
├── frontend/                  # Developer B
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/        # Reusable UI components
│   │   │   ├── ui/            # shadcn components
│   │   │   ├── layout/
│   │   │   └── common/
│   │   │
│   │   ├── features/
│   │   │   └── calendar/
│   │   │       ├── components/
│   │   │       │   ├── CalendarView.tsx
│   │   │       │   ├── CalendarToolbar.tsx
│   │   │       │   ├── ClubFilter.tsx
│   │   │       │   └── EventCard.tsx
│   │   │       │
│   │   │       ├── hooks/
│   │   │       │   └── useEvents.ts
│   │   │       │
│   │   │       └── utils/
│   │   │
│   │   ├── features/
│   │   │   └── events/
│   │   │       ├── components/
│   │   │       │   ├── EventForm.tsx
│   │   │       │   ├── EventDetails.tsx
│   │   │       │   └── DeleteEventDialog.tsx
│   │   │       └── hooks/
│   │   │
│   │   ├── pages/
│   │   │   └── CalendarPage.tsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── eventsService.ts
│   │   │
│   │   ├── config/
│   │   │   └── clubs.ts
│   │   │
│   │   ├── types/
│   │   │   └── event.ts
│   │   │
│   │   ├── mocks/
│   │   │   └── events.ts
│   │   │
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                   # Developer A
│   ├── src/
│   │   ├── handlers/
│   │   │   └── events/
│   │   │       ├── getEvents.ts
│   │   │       ├── getEvent.ts
│   │   │       ├── createEvent.ts
│   │   │       ├── updateEvent.ts
│   │   │       └── deleteEvent.ts
│   │   │
│   │   ├── services/
│   │   │   └── eventService.ts
│   │   │
│   │   ├── repositories/
│   │   │   └── eventRepository.ts
│   │   │
│   │   ├── validation/
│   │   │   └── eventValidation.ts
│   │   │
│   │   └── types/
│   │       └── event.ts
│   │
│   ├── template.yaml
│   ├── package.json
│   └── tsconfig.json
│
├── docs/
│   ├── API.md
│   └── ARCHITECTURE.md
│
├── .gitignore
└── README.md
```

## 4. Stack Tecnológico

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- FullCalendar React

### Backend
- AWS Lambda
- Node.js con TypeScript
- Amazon API Gateway HTTP API
- AWS SDK for JavaScript v3

### Base de datos
- Amazon DynamoDB

### Infraestructura y despliegue
- AWS SAM como infraestructura como código.
- AWS Amplify Hosting para el frontend.
- GitHub para control de versiones.

No introducir servicios de infraestructura adicionales salvo que sea estrictamente necesario.

## 5. Requisitos Funcionales

### RF-01: Calendario Global

La aplicación debe mostrar un calendario mensual con los eventos de todos los clubs de SEA.

Requisitos:
- Mostrar los eventos en sus fechas correspondientes.
- Mostrar el título del evento y la identidad del club.
- Usar un color diferente y consistente para cada club.
- Permitir navegar al mes anterior y al siguiente.
- Proporcionar un botón para volver a la fecha actual.
- Cargar los eventos dinámicamente desde el backend.

### RF-02: Filtrado por Club

Los usuarios deben poder filtrar eventos por club.

Requisitos:
- Mostrar una lista de clubs disponibles.
- Permitir seleccionar uno o varios clubs.
- Permitir limpiar todos los filtros.
- Actualizar el calendario inmediatamente al cambiar los filtros.
- Mostrar los eventos de todos los clubs por defecto.

Para el MVP, usar una configuración de clubs predefinida en el frontend. No construir un sistema de gestión de clubs.

Clubs de ejemplo iniciales:
- UCM
- UPM
- UC3M
- Otros clubs de SEA

Estos son valores de configuración de demo, no una lista oficial exhaustiva.

### RF-03: Detalle de Evento

Al hacer clic en un evento se debe abrir un modal o panel de detalle.

Mostrar:
- Título del evento.
- Descripción.
- Clubs organizadores.
- Fecha y hora de inicio.
- Fecha y hora de fin.
- Ubicación.
- Categoría.

### RF-04: Crear Evento

Proporcionar un formulario para crear un evento.

Campos obligatorios:
- Título.
- Clubs organizadores.
- Fecha y hora de inicio.
- Fecha y hora de fin.

Campos opcionales:
- Descripción.
- Ubicación.
- Categoría.

Validaciones:
- El título no puede estar vacío.
- El club debe estar seleccionado.
- La fecha/hora de fin debe ser posterior a la de inicio.
- Las fechas deben ser válidas.
- Mostrar errores de validación comprensibles.

Tras la creación exitosa, actualizar el calendario sin recargar la página completa.

### RF-05: Editar Evento

Los usuarios deben poder editar todos los campos de un evento.

El formulario debe precargarse con la información existente del evento.

Tras la edición exitosa, actualizar el calendario.

### RF-06: Eliminar Evento

Los usuarios deben poder eliminar eventos.

Antes de eliminar, mostrar un diálogo de confirmación.

Tras la eliminación exitosa, eliminar el evento del calendario.


## 6. Contrato de la API

Esta sección define el contrato entre frontend y backend para que ambos desarrolladores puedan trabajar en paralelo. **Los nombres de rutas, métodos, parámetros y campos de las respuestas deben mantenerse coordinados.**

### URL base

El frontend debe leer la URL base desde una variable de entorno, por ejemplo:

```env
VITE_API_BASE_URL=https://<api-id>.execute-api.<region>.amazonaws.com/<stage>
```

Los endpoints siguientes se construyen añadiendo las rutas indicadas a esa URL base.

### Modelo de evento

Un evento se almacena una sola vez, aunque lo organicen varios clubs. Para representar la coorganización se utiliza `clubIds`, un array de identificadores:

```json
{
  "id": "uuid",
  "title": "Hackathon SEA",
  "description": "Evento de innovación y emprendimiento",
  "clubIds": ["ucm", "uc3m"],
  "category": "hackathon",
  "startAt": "2026-12-15T10:00:00.000Z",
  "endAt": "2026-12-15T18:00:00.000Z",
  "timeZone": "Europe/Madrid",
  "location": "Madrid",
  "capacity": 100,
  "status": "published",
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-01T10:00:00.000Z"
}
```

| Campo | Tipo | Obligatorio al crear | Descripción |
|---|---|---:|---|
| `id` | string | No | Lo genera el backend (UUID). |
| `title` | string | Sí | Nombre del evento. |
| `description` | string | No | Descripción del evento. |
| `clubIds` | string[] | Sí | IDs de los clubs organizadores; mínimo un club. |
| `category` | string | No | Categoría del evento. |
| `startAt` | string | Sí | Fecha/hora de inicio en ISO 8601. |
| `endAt` | string | Sí | Fecha/hora de fin en ISO 8601; debe ser posterior a `startAt`. |
| `timeZone` | string | No | Zona horaria, por ejemplo `Europe/Madrid`. |
| `location` | string | No | Lugar o enlace del evento. |
| `capacity` | number | No | Capacidad informativa del evento; no implica gestión de inscripciones. |
| `status` | string | No | Estado del evento. |
| `createdAt` | string | No | Lo genera el backend. |
| `updatedAt` | string | No | Lo genera/actualiza el backend. |

`createdBy` no forma parte del contrato del MVP porque el README establece que no hay autenticación.

### Endpoints

#### 1. Listar eventos — `GET /events`

Devuelve los eventos del calendario global. Sin filtros, devuelve eventos de todos los clubs.

Query parameters opcionales:

| Parámetro | Tipo | Descripción |
|---|---|---|
| `from` | string | Inicio del rango de fechas (ISO 8601). |
| `to` | string | Fin del rango de fechas (ISO 8601). |
| `clubId` | string | Devuelve eventos cuyo `clubIds` incluya ese club. |
| `category` | string | Filtra por categoría. |
| `search` | string | Búsqueda por texto en el título. |
| `limit` | number | Máximo de elementos solicitados. |
| `nextToken` | string | Token opaco devuelto por la página anterior. |

Ejemplo:

```http
GET /events?from=2026-12-01T00:00:00.000Z&to=2026-12-31T23:59:59.000Z&clubId=ucm&limit=20
```

Respuesta `200 OK`:

```json
{
  "items": [
    {
      "id": "event-uuid",
      "title": "Hackathon SEA",
      "clubIds": ["ucm", "uc3m"],
      "startAt": "2026-12-15T10:00:00.000Z",
      "endAt": "2026-12-15T18:00:00.000Z"
    }
  ],
  "nextToken": null
}
```

Cuando haya más resultados, `nextToken` contendrá un token que el frontend enviará en la siguiente petición. Cuando no haya más resultados, será `null`.

#### 2. Crear evento — `POST /events`

Crea un evento. El backend genera `id`, `createdAt` y `updatedAt`.

Body:

```json
{
  "title": "Hackathon SEA",
  "description": "Evento de innovación y emprendimiento",
  "clubIds": ["ucm", "uc3m"],
  "category": "hackathon",
  "startAt": "2026-12-15T10:00:00.000Z",
  "endAt": "2026-12-15T18:00:00.000Z",
  "timeZone": "Europe/Madrid",
  "location": "Madrid",
  "capacity": 100,
  "status": "published"
}
```

Respuesta `201 Created`: devuelve el objeto de evento creado, incluyendo los campos generados por el backend.

#### 3. Obtener detalle — `GET /events/{id}`

Devuelve un único evento.

Ejemplo:

```http
GET /events/event-uuid
```

Respuesta `200 OK`: devuelve el objeto de evento. Si no existe, devuelve `404 Not Found`.

#### 4. Actualizar evento — `PUT /events/{id}`

Actualiza un evento existente. El frontend enviará los campos editables del evento. `id` y `createdAt` no son modificables; el backend actualiza `updatedAt`.

Ejemplo:

```http
PUT /events/event-uuid
Content-Type: application/json
```

```json
{
  "title": "Hackathon SEA 2026",
  "clubIds": ["ucm", "upm"],
  "startAt": "2026-12-16T10:00:00.000Z",
  "endAt": "2026-12-16T18:00:00.000Z"
}
```

Respuesta `200 OK`: devuelve el evento actualizado. Si no existe, devuelve `404 Not Found`. Los campos obligatorios y las fechas deben seguir cumpliendo las validaciones del modelo.

#### 5. Eliminar evento — `DELETE /events/{id}`

Elimina el evento indicado.

Ejemplo:

```http
DELETE /events/event-uuid
```

Respuesta `204 No Content` si se elimina correctamente. Si no existe, devuelve `404 Not Found`.

### Formato de errores

Todas las respuestas de error deben usar JSON con una estructura consistente:

```json
{
  "message": "Descripción breve del error"
}
```

Códigos esperados:

| Código | Uso |
|---|---|
| `400` | Body inválido, campos obligatorios ausentes o fechas incorrectas. |
| `404` | El evento solicitado no existe. |
| `500` | Error inesperado del servidor. |

### Reglas compartidas frontend/backend

- Las fechas se intercambian en formato ISO 8601. El frontend debe enviar fechas con zona horaria explícita.
- `clubIds` siempre es un array, aunque el evento tenga un único club organizador.
- Un evento coorganizado aparece una sola vez en el calendario.
- El filtro `clubId` devuelve eventos en los que ese club figure dentro de `clubIds`.
- El calendario global muestra todos los eventos por defecto.
- El backend no gestiona inscripciones ni asistentes en este MVP.
- No hay autenticación en este MVP: los endpoints CRUD son públicos, tal como se indica en el alcance. No utilizar este diseño en producción sin añadir autenticación y autorización.

### Responsabilidades para trabajar en paralelo

**Backend**
- Implementar los cinco endpoints definidos en esta sección.
- Persistir y consultar eventos en DynamoDB.
- Validar el modelo y los rangos de fechas.
- Implementar la paginación con `nextToken`.
- Mantener las respuestas y códigos HTTP de este contrato.

**Frontend**
- Implementar `eventsService.ts` para consumir estos endpoints.
- Definir el tipo TypeScript `Event` siguiendo el modelo de esta sección.
- Implementar calendario, filtros, detalle y formularios CRUD.
- Configurar `VITE_API_BASE_URL` en el entorno.
- No llamar directamente a DynamoDB ni asumir rutas distintas a las documentadas.

**Integración**
- Ambos desarrolladores deben usar este README como contrato común.
- Si se cambia un endpoint, parámetro o campo, actualizar primero esta sección y coordinar el cambio con el otro desarrollador.
- Mientras el backend no esté desplegado, el frontend puede trabajar con mocks que respeten exactamente este contrato.

