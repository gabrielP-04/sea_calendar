// Modelo de evento según el contrato de la sección 6 del README.

export interface Event {
  id: string;
  title: string;
  description?: string;
  clubIds: string[];
  category?: string;
  startAt: string; // ISO 8601 con zona horaria explícita
  endAt: string;   // ISO 8601, posterior a startAt
  timeZone?: string;
  location?: string;
  capacity?: number;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

// Campos que el frontend puede enviar al crear. id/createdAt/updatedAt los genera el backend.
export interface EventInput {
  title: string;
  description?: string;
  clubIds: string[];
  category?: string;
  startAt: string;
  endAt: string;
  timeZone?: string;
  location?: string;
  capacity?: number;
  status?: string;
}

// Query params aceptados por GET /events (todos opcionales).
export interface ListEventsQuery {
  from?: string;
  to?: string;
  clubId?: string;
  category?: string;
  search?: string;
  limit?: number;
  nextToken?: string;
}

export interface ListEventsResult {
  items: Event[];
  nextToken: string | null;
}

// Respuesta de error del contrato: { "message": "..." }
export interface ApiError {
  message: string;
}
