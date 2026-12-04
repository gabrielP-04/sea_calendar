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
- Club.
- Fecha y hora de inicio.
- Fecha y hora de fin.
- Ubicación.
- Categoría.

### RF-04: Crear Evento

Proporcionar un formulario para crear un evento.

Campos obligatorios:
- Título.
- Club.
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
