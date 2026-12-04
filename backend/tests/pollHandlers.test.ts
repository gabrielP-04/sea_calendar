import { describe, it, expect, vi } from 'vitest';
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { makePollHandlers } from '../src/handlers/polls/index';
import type { PollService } from '../src/services/pollService';
import {
  NotFoundError,
  ConflictError,
  ForbiddenError,
} from '../src/services/pollService';
import type { Poll, PollResults } from '../src/types/poll';

const poll: Poll = {
  id: 'poll-uuid',
  title: '¿Qué taller preferís?',
  createdBy: 'creator-1',
  createdAt: '2026-12-01T10:00:00.000Z',
  allowMultiple: false,
  status: 'open',
  options: [
    { id: 'op-1', text: 'Lean Startup' },
    { id: 'op-2', text: 'Design Thinking' },
  ],
};

const results: PollResults = {
  ...poll,
  options: [
    { id: 'op-1', text: 'Lean Startup', votes: 2 },
    { id: 'op-2', text: 'Design Thinking', votes: 0 },
  ],
  totalVotes: 2,
};

function makeFakeService() {
  return {
    create: vi.fn().mockResolvedValue({ poll, creatorToken: 'token-1' }),
    list: vi.fn().mockResolvedValue([results]),
    get: vi.fn().mockResolvedValue(results),
    vote: vi.fn().mockResolvedValue(results),
    close: vi.fn().mockResolvedValue(results),
    remove: vi.fn().mockResolvedValue(undefined),
  } as unknown as PollService & Record<keyof PollService, ReturnType<typeof vi.fn>>;
}

const fakeEvent = (overrides: Partial<APIGatewayProxyEventV2>): APIGatewayProxyEventV2 =>
  ({
    requestContext: { http: { method: 'POST', path: '/polls' } },
    rawPath: '/polls',
    headers: {},
    queryStringParameters: undefined,
    pathParameters: undefined,
    body: undefined,
    ...overrides,
  }) as APIGatewayProxyEventV2;

const body = (obj: unknown) => JSON.stringify(obj);

describe('POST /polls (createPoll)', () => {
  it('devuelve 201 con poll y creatorToken', async () => {
    const service = makeFakeService();
    const { createPoll } = makePollHandlers(service);

    const res = await createPoll(
      fakeEvent({
        headers: { 'x-voter-id': 'creator-1' },
        body: body({ title: 'T', allowMultiple: false, options: ['A', 'B'] }),
      })
    );
    const parsed = JSON.parse(res.body as string);

    expect(res.statusCode).toBe(201);
    expect(parsed.poll.id).toBe('poll-uuid');
    expect(parsed.creatorToken).toBe('token-1');
    expect(service.create).toHaveBeenCalledOnce();
  });

  it('devuelve 400 sin cabecera X-Voter-Id', async () => {
    const { createPoll } = makePollHandlers(makeFakeService());
    const res = await createPoll(fakeEvent({ body: body({ title: 'T', allowMultiple: false, options: ['A', 'B'] }) }));
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body as string).message).toMatch(/X-Voter-Id/);
  });

  it('devuelve 400 con una sola opción (servicio real + repo en memoria)', async () => {
    const { PollService } = await import('../src/services/pollService');
    const { InMemoryPollRepo } = await import('./helpers/inMemoryPollRepo');
    const real = new PollService(new InMemoryPollRepo() as never);
    const { createPoll } = makePollHandlers(real);
    const res = await createPoll(
      fakeEvent({
        headers: { 'x-voter-id': 'creator-1' },
        body: body({ title: 'T', allowMultiple: false, options: ['A'] }),
      })
    );
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body as string).message).toMatch(/al menos 2/);
  });
});

describe('GET /polls y /polls/{id}', () => {
  it('lista con voterId de query', async () => {
    const service = makeFakeService();
    const { listPolls } = makePollHandlers(service);

    const res = await listPolls(
      fakeEvent({
        requestContext: { http: { method: 'GET', path: '/polls' } },
        rawPath: '/polls',
        queryStringParameters: { voterId: 'v1' },
      })
    );
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body as string)).toHaveLength(1);
    expect(service.list).toHaveBeenCalledWith('v1', undefined);
  });

  it('detalle 404 si no existe', async () => {
    const service = makeFakeService();
    service.get.mockRejectedValue(new NotFoundError('No existe la encuesta x'));
    const { getPoll } = makePollHandlers(service);

    const res = await getPoll(fakeEvent({ pathParameters: { id: 'x' }, rawPath: '/polls/x' }));
    expect(res.statusCode).toBe(404);
  });
});

describe('POST /polls/{id}/vote (votePoll)', () => {
  it('devuelve 200 con el recuento tras votar', async () => {
    const service = makeFakeService();
    const { votePoll } = makePollHandlers(service);

    const res = await votePoll(
      fakeEvent({
        pathParameters: { id: 'poll-uuid' },
        headers: { 'x-voter-id': 'v1' },
        body: body({ optionId: 'op-1' }),
      })
    );
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body as string).totalVotes).toBe(2);
    expect(service.vote).toHaveBeenCalledWith('poll-uuid', {
      optionId: 'op-1',
      voterId: 'v1',
    });
  });

  it('voto duplicado → 409', async () => {
    const service = makeFakeService();
    service.vote.mockRejectedValue(new ConflictError('Este usuario ya ha votado'));
    const { votePoll } = makePollHandlers(service);

    const res = await votePoll(
      fakeEvent({
        pathParameters: { id: 'poll-uuid' },
        headers: { 'x-voter-id': 'v1' },
        body: body({ optionId: 'op-1' }),
      })
    );
    expect(res.statusCode).toBe(409);
    expect(JSON.parse(res.body as string).message).toMatch(/ya ha votado/);
  });

  it('voto en encuesta cerrada → 409', async () => {
    const service = makeFakeService();
    service.vote.mockRejectedValue(new ConflictError('La encuesta está cerrada'));
    const { votePoll } = makePollHandlers(service);

    const res = await votePoll(
      fakeEvent({ pathParameters: { id: 'x' }, body: body({ optionId: 'a' }), headers: { 'x-voter-id': 'v1' } })
    );
    expect(res.statusCode).toBe(409);
  });

  it('voto sin voterId (ni body ni header) → 400 (servicio real)', async () => {
    const { PollService } = await import('../src/services/pollService');
    const { InMemoryPollRepo } = await import('./helpers/inMemoryPollRepo');
    const real = new PollService(new InMemoryPollRepo() as never);
    const { votePoll } = makePollHandlers(real);
    const res = await votePoll(
      fakeEvent({ pathParameters: { id: 'x' }, body: body({ optionId: 'a' }) })
    );
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body as string).message).toMatch(/voterId/);
  });
});

describe('POST /polls/{id}/close y DELETE (autorización)', () => {
  it('token correcto → 200 al cerrar', async () => {
    const service = makeFakeService();
    const { closePoll } = makePollHandlers(service);

    const res = await closePoll(
      fakeEvent({
        pathParameters: { id: 'poll-uuid' },
        headers: { 'x-creator-token': 'token-1' },
        requestContext: { http: { method: 'POST', path: '/polls/poll-uuid/close' } },
      })
    );
    expect(res.statusCode).toBe(200);
    expect(service.close).toHaveBeenCalledWith('poll-uuid', 'token-1');
  });

  it('token incorrecto → 403', async () => {
    const service = makeFakeService();
    service.close.mockRejectedValue(new ForbiddenError('Solo el creador'));
    const { closePoll } = makePollHandlers(service);

    const res = await closePoll(
      fakeEvent({ pathParameters: { id: 'x' }, headers: { 'x-creator-token': 'malo' } })
    );
    expect(res.statusCode).toBe(403);
  });

  it('DELETE con token → 204', async () => {
    const service = makeFakeService();
    const { deletePoll } = makePollHandlers(service);

    const res = await deletePoll(
      fakeEvent({
        pathParameters: { id: 'poll-uuid' },
        headers: { 'x-creator-token': 'token-1' },
        requestContext: { http: { method: 'DELETE', path: '/polls/poll-uuid' } },
      })
    );
    expect(res.statusCode).toBe(204);
    expect(res.body).toBe('');
  });

  it('DELETE sin token → 403', async () => {
    const service = makeFakeService();
    service.remove.mockRejectedValue(new ForbiddenError('Solo el creador'));
    const { deletePoll } = makePollHandlers(service);

    const res = await deletePoll(fakeEvent({ pathParameters: { id: 'x' } }));
    expect(res.statusCode).toBe(403);
  });
});
