// Servidor de desarrollo: expone la Lambda real por HTTP en localhost,
// con un repositorio EN MEMORIA para no depender de DynamoDB/AWS.
// Solo para probar con Postman/curl. Uso: npm run dev.
import http from 'node:http';
import { URL } from 'node:url';
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { createRouterHandler } from './handlers/events/router';
import { EventService } from './services/eventService';
import type { Event, ListEventsQuery, ListEventsResult } from './types/event';

// Repositorio en memoria (mismas operaciones que EventRepository).
class InMemoryRepo {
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
    const from = query.from;
    const to = query.to;
    const clubId = query.clubId;
    const category = query.category;
    const search = query.search;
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

const repo = new InMemoryRepo();
const handler = createRouterHandler(new EventService(repo as never));
const PORT = Number(process.env.PORT ?? 3001);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  const id = url.pathname.startsWith('/events/') && url.pathname.length > '/events/'.length
    ? decodeURIComponent(url.pathname.slice('/events/'.length))
    : undefined;

  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const body = Buffer.concat(chunks).toString('utf8');

  // Preflight CORS: API Gateway lo responde solo en producción; aquí lo
  // emulamos para que el navegador del frontend no falle en local.
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    });
    return res.end();
  }

  const apiEvent = {
    version: '2.0',
    routeKey: '$default',
    rawPath: url.pathname,
    rawQueryString: url.searchParams.toString(),
    headers: {},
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
    pathParameters: id ? { id } : undefined,
    queryStringParameters: Object.fromEntries(
      [...url.searchParams.entries()].filter(([, v]) => v !== '')
    ),
  } as unknown as APIGatewayProxyEventV2;

  try {
    const result = (await handler(apiEvent)) as {
      statusCode: number;
      body?: string;
    };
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
  console.log('Endpoints: GET/POST /events | GET/PUT/DELETE /events/{id}');
});
