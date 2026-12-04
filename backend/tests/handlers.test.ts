import { describe, it, expect, vi } from 'vitest';
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { makeHandlers } from '../src/handlers/events/index';
import type { EventService } from '../src/services/eventService';
import { NotFoundError } from '../src/services/eventService';
import type { Event, ListEventsResult } from '../src/types/event';

// Servicio falso: no toca DynamoDB. Los handlers solo dependen de EventService.
const sampleEvent: Event = {
  id: 'event-uuid',
  title: 'Hackathon SEA',
  clubIds: ['ucm', 'uc3m'],
  startAt: '2026-12-15T10:00:00.000Z',
  endAt: '2026-12-15T18:00:00.000Z',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};

function makeFakeService() {
  return {
    list: vi.fn().mockResolvedValue({ items: [sampleEvent], nextToken: null } as ListEventsResult),
    get: vi.fn().mockResolvedValue(sampleEvent),
    create: vi.fn().mockResolvedValue(sampleEvent),
    update: vi.fn().mockResolvedValue(sampleEvent),
    remove: vi.fn().mockResolvedValue(undefined),
  } as unknown as EventService & Record<keyof EventService, ReturnType<typeof vi.fn>>;
}

const fakeEvent = (overrides: Partial<APIGatewayProxyEventV2>): APIGatewayProxyEventV2 =>
  ({
    requestContext: { http: { method: 'GET', path: '/events' } },
    queryStringParameters: undefined,
    pathParameters: undefined,
    body: undefined,
    ...overrides,
  }) as APIGatewayProxyEventV2;

const body = (obj: unknown) => JSON.stringify(obj);

describe('GET /events (getEvents)', () => {
  it('devuelve 200 con items y nextToken null', async () => {
    const service = makeFakeService();
    const { getEvents } = makeHandlers(service);

    const res = await getEvents(
      fakeEvent({
        queryStringParameters: { from: '2026-12-01T00:00:00.000Z', to: '2026-12-31T23:59:59.000Z' },
      })
    );
    const parsed = JSON.parse(res.body as string);

    expect(res.statusCode).toBe(200);
    expect(parsed.items).toHaveLength(1);
    expect(parsed.nextToken).toBeNull();
    expect(service.list).toHaveBeenCalledWith({
      from: '2026-12-01T00:00:00.000Z',
      to: '2026-12-31T23:59:59.000Z',
    });
  });

  it('devuelve 400 si from es una fecha inválida', async () => {
    const { getEvents } = makeHandlers(makeFakeService());
    const res = await getEvents(fakeEvent({ queryStringParameters: { from: 'ayer' } }));
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body as string)).toHaveProperty('message');
  });
});

describe('GET /events/{id} (getEvent)', () => {
  it('devuelve 200 y el evento', async () => {
    const { getEvent } = makeHandlers(makeFakeService());
    const res = await getEvent(fakeEvent({ pathParameters: { id: 'event-uuid' } }));

    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body as string).id).toBe('event-uuid');
  });

  it('devuelve 404 si el servicio lanza NotFoundError', async () => {
    const service = makeFakeService();
    service.get.mockRejectedValue(new NotFoundError('No existe el evento x'));
    const { getEvent } = makeHandlers(service);

    const res = await getEvent(fakeEvent({ pathParameters: { id: 'x' } }));
    expect(res.statusCode).toBe(404);
  });

  it('devuelve 400 sin id en la ruta', async () => {
    const { getEvent } = makeHandlers(makeFakeService());
    const res = await getEvent(fakeEvent({}));
    expect(res.statusCode).toBe(400);
  });
});

describe('POST /events (createEvent)', () => {
  it('devuelve 201 con el evento creado', async () => {
    const service = makeFakeService();
    const { createEvent } = makeHandlers(service);

    const res = await createEvent(
      fakeEvent({
        requestContext: { http: { method: 'POST', path: '/events' } },
        body: body({ title: 'Hackathon SEA', clubIds: ['ucm'], startAt: '2026-12-15T10:00:00.000Z', endAt: '2026-12-15T18:00:00.000Z' }),
      })
    );

    expect(res.statusCode).toBe(201);
    expect(JSON.parse(res.body as string).title).toBe('Hackathon SEA');
    expect(service.create).toHaveBeenCalledOnce();
  });

  it('devuelve 400 si falta el título (servicio real + repo en memoria)', async () => {
    const { EventService } = await import('../src/services/eventService');
    const inMemory = {
      store: new Map(),
      async save(e: { id: string }) { (this.store as Map<string, unknown>).set(e.id, e); },
      async findById(id: string) { return (this.store as Map<string, unknown>).get(id) ?? null; },
      async deleteById(id: string) { return (this.store as Map<string, unknown>).delete(id); },
    };
    const real = new EventService(inMemory as never);
    const { createEvent } = makeHandlers(real);
    const res = await createEvent(
      fakeEvent({
        body: body({ clubIds: ['ucm'], startAt: '2026-12-15T10:00:00.000Z', endAt: '2026-12-15T18:00:00.000Z' }),
      })
    );
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body as string).message).toMatch(/título/i);
  });

  it('devuelve 400 si el body no es JSON válido', async () => {
    const { createEvent } = makeHandlers(makeFakeService());
    const res = await createEvent(fakeEvent({ body: 'no-soy-json{' }));
    expect(res.statusCode).toBe(400);
  });

  it('devuelve 500 ante un error inesperado del servicio', async () => {
    const service = makeFakeService();
    service.create.mockRejectedValue(new Error('DynamoDB caído'));
    const { createEvent } = makeHandlers(service);

    const res = await createEvent(
      fakeEvent({
        body: body({ title: 'x', clubIds: ['ucm'], startAt: '2026-12-15T10:00:00.000Z', endAt: '2026-12-15T18:00:00.000Z' }),
      })
    );
    expect(res.statusCode).toBe(500);
  });
});

describe('PUT /events/{id} (updateEvent)', () => {
  it('devuelve 200 con el evento actualizado', async () => {
    const service = makeFakeService();
    const { updateEvent } = makeHandlers(service);

    const res = await updateEvent(
      fakeEvent({
        pathParameters: { id: 'event-uuid' },
        body: body({ title: 'Hackathon SEA 2026' }),
      })
    );

    expect(res.statusCode).toBe(200);
    expect(service.update).toHaveBeenCalledWith('event-uuid', { title: 'Hackathon SEA 2026' });
  });

  it('devuelve 404 si el evento no existe', async () => {
    const service = makeFakeService();
    service.update.mockRejectedValue(new NotFoundError('No existe'));
    const { updateEvent } = makeHandlers(service);

    const res = await updateEvent(
      fakeEvent({ pathParameters: { id: 'x' }, body: body({ title: 'y' }) })
    );
    expect(res.statusCode).toBe(404);
  });
});

describe('DELETE /events/{id} (deleteEvent)', () => {
  it('devuelve 204 sin body', async () => {
    const service = makeFakeService();
    const { deleteEvent } = makeHandlers(service);

    const res = await deleteEvent(fakeEvent({ pathParameters: { id: 'event-uuid' } }));
    expect(res.statusCode).toBe(204);
    expect(res.body).toBe('');
    expect(service.remove).toHaveBeenCalledWith('event-uuid');
  });

  it('devuelve 404 si el evento no existe', async () => {
    const service = makeFakeService();
    service.remove.mockRejectedValue(new NotFoundError('No existe'));
    const { deleteEvent } = makeHandlers(service);

    const res = await deleteEvent(fakeEvent({ pathParameters: { id: 'x' } }));
    expect(res.statusCode).toBe(404);
  });

  it('devuelve 400 sin id en la ruta', async () => {
    const { deleteEvent } = makeHandlers(makeFakeService());
    const res = await deleteEvent(fakeEvent({}));
    expect(res.statusCode).toBe(400);
  });
});
