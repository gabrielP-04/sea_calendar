// Servidor de desarrollo: expone las Lambdas reales por HTTP en localhost,
// con repositorios EN MEMORIA para no depender de DynamoDB/AWS.
// Solo para probar con Postman/curl. Uso: npm run dev.
import http from 'node:http';
import { URL } from 'node:url';
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { createRouterHandler } from './handlers/events/router';
import { createPollRouterHandler } from './handlers/polls/router';
import { EventService } from './services/eventService';
import { PollService } from './services/pollService';
import type { Event, ListEventsQuery, ListEventsResult } from './types/event';
import type { Poll, PollResults, VoteInput, PollInput } from './types/poll';

// ---------- eventos: repositorio en memoria ----------
class InMemoryEventRepo {
  store: Event[] = [];

  async save(event: Event) {
    this.store = this.store.filter((e) => e.id !== event.id);
    this.store.push(event);
  }
  async findById(id: string) {
    return this.store.find((e) => e.id === id) ?? null;
  }
  async deleteById(id: string) {
    const before = this.store.length;
    this.store = this.store.filter((e) => e.id !== id);
    return this.store.length < before;
  }
  async list(query: ListEventsQuery): Promise<ListEventsResult> {
    let items = [...this.store];
    const { from, to, clubId, category, search } = query;
    if (from) items = items.filter((e) => e.startAt >= from);
    if (to) items = items.filter((e) => e.startAt <= to);
    if (clubId) items = items.filter((e) => e.clubIds.includes(clubId));
    if (category) items = items.filter((e) => e.category === category);
    if (search) items = items.filter((e) => e.title.toLowerCase().includes(search.toLowerCase()));
    items.sort((a, b) => a.startAt.localeCompare(b.startAt));
    const limit = query.limit ?? items.length;
    return { items: items.slice(0, limit), nextToken: null };
  }
}

// ---------- encuestas: repositorio en memoria ----------
// Replica la semántica de la tabla pk/sk: un item por poll, opción y voto,
// con la escritura condicionada de saveVote fallando si el usuario ya votó.
interface PollRow {
  poll: Poll;
  creatorToken: string;
  votes: Map<string, string[]>; // voterId -> optionIds
}

class InMemoryPollRepo {
  polls = new Map<string, PollRow>();

  async savePoll(poll: Poll, creatorToken: string): Promise<void> {
    if (this.polls.has(poll.id)) throw new Error('ConditionalCheckFailedException');
    this.polls.set(poll.id, { poll, creatorToken, votes: new Map() });
  }
  async findPollItem(id: string) {
    const row = this.polls.get(id);
    return row ? { pk: `POLL#${id}`, sk: 'METADATA', ...row.poll, creatorToken: row.creatorToken } : null;
  }
  async findPollItems(id: string) {
    const row = this.polls.get(id);
    if (!row) return [];
    const items = [
      { pk: `POLL#${id}`, sk: 'METADATA', ...row.poll, creatorToken: row.creatorToken },
      ...row.poll.options.map((o) => ({ pk: `POLL#${id}`, sk: `OPTION#${o.id}`, text: o.text })),
      ...[...row.votes.entries()].map(([voterId, optionIds]) => ({
        pk: `POLL#${id}`,
        sk: `VOTE#${voterId}`,
        optionIds,
      })),
    ];
    return items as never;
  }
  async listPollItems() {
    return [...this.polls.values()].map((row) => ({
      pk: `POLL#${row.poll.id}`,
      sk: 'METADATA',
      ...row.poll,
      creatorToken: row.creatorToken,
    })) as never;
  }
  async saveVote(pollId: string, voterId: string, optionIds: string[]): Promise<void> {
    const row = this.polls.get(pollId);
    if (!row) throw new Error('ConditionalCheckFailedException');
    if (row.votes.has(voterId)) {
      const err = new Error('La escritura condicionada ha fallado');
      err.name = 'ConditionalCheckFailedException';
      throw err;
    }
    row.votes.set(voterId, [...optionIds]);
  }
  async updateStatus(pollId: string, status: 'open' | 'closed'): Promise<void> {
    const row = this.polls.get(pollId);
    if (row) row.poll.status = status;
  }
  async deletePoll(pollId: string): Promise<boolean> {
    return this.polls.delete(pollId);
  }
}

const eventsRepo = new InMemoryEventRepo();
const eventsHandler = createRouterHandler(new EventService(eventsRepo as never));
const pollsHandler = createPollRouterHandler(
  new PollService(
    new InMemoryPollRepo() as never,
    // El enlace poll→evento se valida contra los eventos en memoria.
    // (Devuelve la Promise<boolean> directamente: no envolver en !!)
    async (eventId: string) => (await eventsRepo.findById(eventId)) !== null
  )
);
const PORT = Number(process.env.PORT ?? 3001);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);

  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const body = Buffer.concat(chunks).toString('utf8');

  // Preflight CORS: en producción lo resuelve API Gateway; aquí lo emulamos.
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Voter-Id, X-Creator-Token',
      'Access-Control-Max-Age': '86400',
    });
    return res.end();
  }

  const headers: Record<string, string> = {};
  for (const [k, v] of Object.entries(req.headers)) {
    headers[k] = Array.isArray(v) ? v.join(',') : (v ?? '');
  }

  const apiEvent = {
    version: '2.0',
    routeKey: '$default',
    rawPath: url.pathname,
    rawQueryString: url.searchParams.toString(),
    headers,
    requestContext: {
      accountId: 'local',
      apiId: 'local',
      domainName: `localhost:${PORT}`,
      http: {
        method: (req.method ?? 'GET') as never,
        path: url.pathname,
        protocol: 'HTTP/1.1',
        sourceIp: '127.0.0.1',
        userAgent: '',
      },
      requestId: 'local',
      stage: 'local',
      time: new Date().toISOString(),
      timeEpoch: Date.now(),
    },
    body: body || undefined,
    isBase64Encoded: false,
    pathParameters: undefined,
    queryStringParameters: Object.fromEntries(
      [...url.searchParams.entries()].filter(([, v]) => v !== '')
    ),
  } as unknown as APIGatewayProxyEventV2;

  const isPolls = url.pathname === '/polls' || url.pathname.startsWith('/polls/');
  const handler = isPolls ? pollsHandler : eventsHandler;

  // El router de eventos lee el id de pathParameters (API Gateway lo haría);
  // el de encuestas lo parsea de rawPath.
  if (!isPolls) {
    const eventId = url.pathname.startsWith('/events/') && url.pathname.length > '/events/'.length
      ? decodeURIComponent(url.pathname.slice('/events/'.length))
      : undefined;
    if (eventId) apiEvent.pathParameters = { id: eventId };
  }

  try {
    const result = (await handler(apiEvent)) as { statusCode: number; body?: string };
    res.writeHead(result.statusCode, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(result.body ?? '');
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Error inesperado' }));
  }
});

server.listen(PORT, () => {
  console.log(`SEA calendar dev server: http://localhost:${PORT}`);
  console.log('Almacenamiento: EN MEMORIA (se pierde al reiniciar)');
  console.log('Events: GET/POST /events | GET/PUT/DELETE /events/{id}');
  console.log('Polls:  POST /polls | GET /polls[/{id}] | POST /polls/{id}/vote | /close | DELETE');
});
