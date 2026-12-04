import { describe, it, expect, beforeAll } from 'vitest';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { createPollRouterHandler } from '../src/handlers/polls/router';
import { PollService } from '../src/services/pollService';
import { InMemoryPollRepo } from './helpers/inMemoryPollRepo';

// Pruebas de integración a través del router completo (dispatch por ruta).
// El bug del listado (GET /polls sin {id} no enrutaba) se coló porque los
// handlers se testeaban aislados; estos tests cubren el dispatch.

const fakeEvent = (method: string, path: string, overrides: Partial<APIGatewayProxyEventV2> = {}): APIGatewayProxyEventV2 =>
  ({
    requestContext: { http: { method, path } },
    rawPath: path,
    headers: {},
    queryStringParameters: undefined,
    pathParameters: undefined,
    body: undefined,
    ...overrides,
  }) as APIGatewayProxyEventV2;

const body = (obj: unknown) => JSON.stringify(obj);
const POLL_BODY = { title: 'T', allowMultiple: false, options: ['A', 'B'] };

describe('createPollRouterHandler — dispatch por ruta', () => {
  let handler: ReturnType<typeof createPollRouterHandler>;
  let firstPollId: string;
  let firstOptionId: string;
  let creatorToken: string;

  beforeAll(async () => {
    handler = createPollRouterHandler(new PollService(new InMemoryPollRepo() as never));

    // POST /polls — crear
    const created = await handler(
      fakeEvent('POST', '/polls', {
        headers: { 'x-voter-id': 'creator-1' },
        body: body(POLL_BODY),
      })
    );
    expect(created.statusCode).toBe(201);
    const parsed = JSON.parse(created.body as string);
    firstPollId = parsed.poll.id;
    firstOptionId = parsed.poll.options[0].id;
    creatorToken = parsed.creatorToken;
  });

  it('GET /polls lista las encuestas (raíz, sin id)', async () => {
    const res = await handler(fakeEvent('GET', '/polls'));
    expect(res.statusCode).toBe(200);
    const parsed = JSON.parse(res.body as string);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe(firstPollId);
  });

  it('GET /polls/ (con barra final) también lista', async () => {
    const res = await handler(fakeEvent('GET', '/polls/'));
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body as string)).toHaveLength(1);
  });

  it('GET /polls/{id} devuelve el detalle', async () => {
    const res = await handler(
      fakeEvent('GET', `/polls/${firstPollId}`, {
        queryStringParameters: { voterId: 'v1' },
      })
    );
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body as string).id).toBe(firstPollId);
  });

  it('POST /polls/{id}/vote vota a través del router', async () => {
    const res = await handler(
      fakeEvent('POST', `/polls/${firstPollId}/vote`, {
        headers: { 'x-voter-id': 'v1' },
        body: body({ optionId: firstOptionId }),
      })
    );
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body as string).totalVotes).toBe(1);
  });

  it('POST /polls/{id}/close cierra con el token del creador', async () => {
    const res = await handler(
      fakeEvent('POST', `/polls/${firstPollId}/close`, {
        headers: { 'x-creator-token': creatorToken },
      })
    );
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body as string).status).toBe('closed');
  });

  it('DELETE /polls/{id} borra con el token', async () => {
    const res = await handler(
      fakeEvent('DELETE', `/polls/${firstPollId}`, {
        headers: { 'x-creator-token': creatorToken },
      })
    );
    expect(res.statusCode).toBe(204);

    // y desaparece del listado
    const list = await handler(fakeEvent('GET', '/polls'));
    expect(JSON.parse(list.body as string)).toHaveLength(0);
  });

  it('rutas desconocidas → 400', async () => {
    const res = await handler(fakeEvent('PATCH', '/polls'));
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body as string).message).toMatch(/no soportada/);
  });
});
