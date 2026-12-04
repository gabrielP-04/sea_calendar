import { useState, useEffect, useCallback } from 'react';
import type { EventInput, EventPatch, SEAEvent } from '../../../types/event';
import { eventsService } from '../../../services/eventsService';

export function useEvents() {
  const [events, setEvents] = useState<SEAEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await eventsService.getAll();
      setEvents(data);
    } catch (err) {
      setError('Error al cargar los eventos.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const createEvent = async (event: EventInput) => {
    const created = await eventsService.create(event);
    setEvents((prev) => [...prev, created]);
    return created;
  };

  const updateEvent = async (id: string, event: EventPatch) => {
    const updated = await eventsService.update(id, event);
    setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
    return updated;
  };

  const deleteEvent = async (id: string) => {
    await eventsService.delete(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return { events, loading, error, createEvent, updateEvent, deleteEvent, refetch: fetchEvents };
}
