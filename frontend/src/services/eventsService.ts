import type { EventInput, EventPatch, ListEventsResponse, SEAEvent } from '../types/event';
import { MOCK_EVENTS, mockToEvent } from '../mocks/events';
import { apiFetch } from './api';

// Sin VITE_API_URL usamos los mocks (desarrollo sin backend).
const USE_MOCK = !import.meta.env.VITE_API_URL;

export const eventsService = {
  // GET /events — el backend devuelve { items, nextToken }
  async getAll(): Promise<SEAEvent[]> {
    if (USE_MOCK) return Promise.resolve(MOCK_EVENTS.map(mockToEvent));
    const data = await apiFetch<ListEventsResponse>('/events');
    return data.items ?? [];
  },

  // POST /events — 201 con el evento creado
  async create(event: EventInput): Promise<SEAEvent> {
    if (USE_MOCK) {
      const now = new Date().toISOString();
      const newEvent: SEAEvent = {
        ...event,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      MOCK_EVENTS.push(newEvent);
      return newEvent;
    }
    return apiFetch<SEAEvent>('/events', {
      method: 'POST',
      body: JSON.stringify(event),
    });
  },

  // PUT /events/{id} — actualización parcial, 200 con el evento
  async update(id: string, event: EventPatch): Promise<SEAEvent> {
    if (USE_MOCK) {
      const idx = MOCK_EVENTS.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error('Event not found');
      MOCK_EVENTS[idx] = {
        ...MOCK_EVENTS[idx],
        ...event,
        updatedAt: new Date().toISOString(),
      };
      return MOCK_EVENTS[idx];
    }
    return apiFetch<SEAEvent>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(event),
    });
  },

  // DELETE /events/{id} — 204 sin body
  async delete(id: string): Promise<void> {
    if (USE_MOCK) {
      const idx = MOCK_EVENTS.findIndex((e) => e.id === id);
      if (idx !== -1) MOCK_EVENTS.splice(idx, 1);
      return;
    }
    await apiFetch<void>(`/events/${id}`, { method: 'DELETE' });
  },
};
