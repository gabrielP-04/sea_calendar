import { describe, it, expect, beforeEach } from 'vitest';
import { EventService, NotFoundError } from '../src/services/eventService';
import type { EventRepository } from '../src/repositories/eventRepository';
import type { Event } from '../src/types/event';

// Repositorio en memoria para testear el servicio sin DynamoDB.
class InMemoryEventRepository implements Partial<EventRepository> {
  store = new Map<string, Event>();

  async save(event: Event): Promise<void> {
    this.store.set(event.id, { ...event });
  }
  async findById(id: string): Promise<Event | null> {
    return this.store.get(id) ?? null;
  }
  async deleteById(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}

const validInput = () => ({
  title: 'Hackathon SEA',
  clubIds: ['ucm', 'uc3m'],
  startAt: '2026-12-15T10:00:00.000Z',
  endAt: '2026-12-15T18:00:00.000Z',
  location: 'Madrid',
});

let repo: InMemoryEventRepository;
let service: EventService;

beforeEach(() => {
  repo = new InMemoryEventRepository();
  service = new EventService(repo as unknown as EventRepository);
});

describe('EventService.create', () => {
  it('genera id, createdAt y updatedAt y persiste el evento', async () => {
    const event = await service.create(validInput());

    expect(event.id).toMatch(/[0-9a-f-]{36}/);
    expect(event.createdAt).toBeTypeOf('string');
    expect(event.updatedAt).toBe(event.createdAt);
    expect(repo.store.get(event.id)).toEqual(event);
  });

  it('rechaza un input inválido sin persistir nada', async () => {
    await expect(
      service.create({ ...validInput(), endAt: '2026-12-14T18:00:00.000Z' })
    ).rejects.toThrowError(/posterior/);
    expect(repo.store.size).toBe(0);
  });
});

describe('EventService.get', () => {
  it('devuelve el evento existente', async () => {
    const created = await service.create(validInput());
    await expect(service.get(created.id)).resolves.toEqual(created);
  });

  it('lanza NotFoundError si no existe', async () => {
    await expect(service.get('inexistente')).rejects.toThrowError(NotFoundError);
  });
});

describe('EventService.update', () => {
  it('fusiona un parche parcial y actualiza updatedAt', async () => {
    const created = await service.create(validInput());
    const updated = await service.update(created.id, { title: 'Hackathon SEA 2026' });

    expect(updated.title).toBe('Hackathon SEA 2026');
    expect(updated.clubIds).toEqual(['ucm', 'uc3m']); // sin cambios
    expect(updated.location).toBe('Madrid'); // sin cambios
    expect(updated.updatedAt >= created.updatedAt).toBe(true);
    expect(updated.createdAt).toBe(created.createdAt); // inmutable
    expect(updated.id).toBe(created.id);
  });

  it('no puede dejar el evento inválido: endAt anterior al startAt heredado', async () => {
    const created = await service.create(validInput());
    await expect(
      service.update(created.id, { endAt: '2026-12-15T08:00:00.000Z' })
    ).rejects.toThrowError(/posterior/);
  });

  it('404 (NotFoundError) si el evento no existe', async () => {
    await expect(service.update('inexistente', { title: 'x' })).rejects.toThrowError(
      NotFoundError
    );
  });
});

describe('EventService.remove', () => {
  it('elimina el evento', async () => {
    const created = await service.create(validInput());
    await service.remove(created.id);
    expect(repo.store.has(created.id)).toBe(false);
  });

  it('lanza NotFoundError si no existe', async () => {
    await expect(service.remove('inexistente')).rejects.toThrowError(NotFoundError);
  });
});
