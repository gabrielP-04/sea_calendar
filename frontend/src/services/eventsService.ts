import type { SEAEvent, Poll } from '../types/event';
import { MOCK_EVENTS } from '../mocks/events';
import { apiFetch } from './api';

const USE_MOCK = !import.meta.env.VITE_API_URL;

/** Simulated push notification */
function simulatePush(event: SEAEvent, message: string) {
  console.info(`📲 [PUSH] → "${event.title}": ${message}`);
}

/**
 * Checks all unresolved polls whose deadline has passed and
 * resolves them by picking the option with the most votes.
 * Returns the list of events that were resolved.
 */
function resolveExpiredPolls(): SEAEvent[] {
  const now = new Date();
  const resolved: SEAEvent[] = [];

  MOCK_EVENTS.forEach((event, idx) => {
    const poll = event.poll;
    if (!poll || poll.resolved) return;
    if (new Date(poll.deadline) > now) return;

    // Pick winner
    const winner = [...poll.options].sort((a, b) => b.votes - a.votes)[0];
    if (!winner) return;

    MOCK_EVENTS[idx] = {
      ...event,
      startDate: winner.startDate,
      endDate: winner.endDate,
      poll: { ...poll, resolved: true, winnerOptionId: winner.id },
    };

    resolved.push(MOCK_EVENTS[idx]);
    simulatePush(MOCK_EVENTS[idx], `¡La fecha del evento ha quedado fijada! ${new Date(winner.startDate).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}`);
  });

  return resolved;
}

export const eventsService = {
  async getAll(): Promise<SEAEvent[]> {
    if (USE_MOCK) {
      resolveExpiredPolls();
      return Promise.resolve([...MOCK_EVENTS]);
    }
    return apiFetch<SEAEvent[]>('/events');
  },

  async create(event: Omit<SEAEvent, 'id'>): Promise<SEAEvent> {
    if (USE_MOCK) {
      const newEvent: SEAEvent = { ...event, id: crypto.randomUUID() };
      MOCK_EVENTS.push(newEvent);

      if (newEvent.poll) {
        simulatePush(newEvent, `Vota tu fecha preferida antes del ${new Date(newEvent.poll.deadline).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}`);
      } else {
        simulatePush(newEvent, `Nuevo evento el ${new Date(newEvent.startDate).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}`);
      }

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

  /** Vote for a poll option. Returns the updated event. */
  async vote(eventId: string, optionId: string): Promise<SEAEvent> {
    if (USE_MOCK) {
      const idx = MOCK_EVENTS.findIndex((e) => e.id === eventId);
      if (idx === -1) throw new Error('Event not found');
      const event = MOCK_EVENTS[idx];
      if (!event.poll) throw new Error('Event has no poll');
      if (event.poll.resolved) throw new Error('Poll already resolved');
      if (new Date(event.poll.deadline) < new Date()) throw new Error('Poll deadline passed');

      const updatedPoll: Poll = {
        ...event.poll,
        options: event.poll.options.map((opt) =>
          opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
        ),
      };

      MOCK_EVENTS[idx] = { ...event, poll: updatedPoll };
      return Promise.resolve(MOCK_EVENTS[idx]);
    }
    return apiFetch<SEAEvent>(`/events/${eventId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ optionId }),
    });
  },
};
