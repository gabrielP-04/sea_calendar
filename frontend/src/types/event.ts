// Modelo de evento según el contrato de la API (sección 6 del README).
export interface SEAEvent {
  id: string;
  title: string;
  description?: string;
  clubIds: string[];        // uno o más clubs organizadores
  category?: string;
  startAt: string;          // ISO 8601 con zona horaria
  endAt: string;            // ISO 8601, posterior a startAt
  timeZone?: string;
  location?: string;
  capacity?: number;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

// Payload de creación: el backend genera id, createdAt y updatedAt.
export type EventInput = Omit<SEAEvent, 'id' | 'createdAt' | 'updatedAt'>;

// Actualización parcial: solo los campos editables que cambian.
export type EventPatch = Partial<EventInput>;

// Respuesta paginada de GET /events.
export interface ListEventsResponse {
  items: SEAEvent[];
  nextToken: string | null;
}

export interface Club {
  id: string;
  name: string;
  color: string;
}
