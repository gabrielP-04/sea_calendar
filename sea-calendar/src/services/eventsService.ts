import type { SEAEvent } from '../types/event';
import { MOCK_EVENTS } from '../mocks/events';
import { apiFetch } from './api';

const USE_MOCK = !import.meta.env.VITE_API_URL;

export const eventsService = {
  async getAll(): Promise<SEAEvent[]> {
    if (USE_MOCK) return Promise.resolve([...MOCK_EVENTS]);
    return apiFetch<SEAEvent[]>('/events');
  },

  async create(event: Omit<SEAEvent, 'id'>): Promise<SEAEvent> {
    if (USE_MOCK) {
      const newEvent = { ...event, id: crypto.randomUUID() };
      MOCK_EVENTS.push(newEvent);
      return Promise.resolve(newEvent);
    }
    return apiFetch<SEAEvent>('/events', { method: 'POST', body: JSON.stringify(event) });
  },

  async update(id: string, event: Partial<SEAEvent>): Promise<SEAEvent> {
    if (USE_MOCK) {
      const idx = MOCK_EVENTS.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error('Event not found');
      MOCK_EVENTS[idx] = { ...MOCK_EVENTS[idx], ...event };
      return Promise.resolve(MOCK_EVENTS[idx]);
    }
    return apiFetch<SEAEvent>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(event) });
  },

  async delete(id: string): Promise<void> {
    if (USE_MOCK) {
      const idx = MOCK_EVENTS.findIndex((e) => e.id === id);
      if (idx !== -1) MOCK_EVENTS.splice(idx, 1);
      return Promise.resolve();
    }
    return apiFetch<void>(`/events/${id}`, { method: 'DELETE' });
  },
};
