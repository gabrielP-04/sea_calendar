// Lógica de negocio: valida, genera id/timestamps y delega en el repositorio.
import { randomUUID } from 'node:crypto';
import type { Event, EventInput, ListEventsQuery, ListEventsResult } from '../types/event';
import { EventRepository } from '../repositories/eventRepository';
import { validateEventInput, ValidationError } from '../validation/eventValidation';

export class NotFoundError extends Error {}
export { ValidationError };

const nowIso = () => new Date().toISOString();

export class EventService {
  constructor(private repo: EventRepository) {}

  async list(query: ListEventsQuery): Promise<ListEventsResult> {
    return this.repo.list(query);
  }

  async get(id: string): Promise<Event> {
    const event = await this.repo.findById(id);
    if (!event) throw new NotFoundError(`No existe el evento ${id}`);
    return event;
  }

  async create(input: unknown): Promise<Event> {
    const validated = validateEventInput(input, { partial: false });
    const timestamp = nowIso();
    const event: Event = {
      ...validated,
      id: randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    await this.repo.save(event);
    return event;
  }

  // Update parcial: fusiona con el evento existente y valida el resultado,
  // de modo que los campos obligatorios sigan cumpliendo el modelo.
  async update(id: string, input: unknown): Promise<Event> {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundError(`No existe el evento ${id}`);

    const patch = validateEventInput(input, { partial: true });
    const merged = { ...existing, ...patch };

    // Valida el resultado fusionado (title, clubIds, fechas completos).
    const validated = validateEventInput(merged, { partial: false });

    const updated: Event = {
      ...existing,
      ...validated,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: nowIso(),
    };
    await this.repo.save(updated);
    return updated;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.repo.deleteById(id);
    if (!deleted) throw new NotFoundError(`No existe el evento ${id}`);
  }
}
