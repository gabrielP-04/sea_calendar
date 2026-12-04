import type { EventInput, ListEventsQuery } from '../types/event';

export class ValidationError extends Error {}

const isIsoDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:\d{2})$/.test(value)) {
    return false;
  }
  const time = Date.parse(value);
  return !Number.isNaN(time);
};

// Validación completa del input de creación/actualización.
// `partial` permite actualizar un subconjunto: se validan solo los campos presentes.
export function validateEventInput(input: unknown, options: { partial: boolean }): EventInput {
  if (typeof input !== 'object' || input === null) {
    throw new ValidationError('El body de la petición debe ser un objeto JSON válido');
  }
  const body = input as Record<string, unknown>;

  // ---- title ----
  let title: string | undefined;
  if (body.title !== undefined || !options.partial) {
    if (typeof body.title !== 'string' || body.title.trim() === '') {
      throw new ValidationError('El título es obligatorio y no puede estar vacío');
    }
    title = body.title.trim();
  }

  // ---- clubIds ----
  let clubIds: string[] | undefined;
  if (body.clubIds !== undefined || !options.partial) {
    if (
      !Array.isArray(body.clubIds) ||
      body.clubIds.length === 0 ||
      !body.clubIds.every((c) => typeof c === 'string' && c.trim() !== '')
    ) {
      throw new ValidationError('clubIds debe ser un array con al menos un identificador de club');
    }
    clubIds = [...new Set((body.clubIds as string[]).map((c) => c.trim()))];
  }

  // ---- fechas ----
  let startAt: string | undefined;
  let endAt: string | undefined;
  if (body.startAt !== undefined || !options.partial) {
    if (typeof body.startAt !== 'string' || !isIsoDate(body.startAt)) {
      throw new ValidationError('startAt debe ser una fecha válida en formato ISO 8601 con zona horaria');
    }
    startAt = body.startAt;
  }
  if (body.endAt !== undefined || !options.partial) {
    if (typeof body.endAt !== 'string' || !isIsoDate(body.endAt)) {
      throw new ValidationError('endAt debe ser una fecha válida en formato ISO 8601 con zona horaria');
    }
    endAt = body.endAt;
  }
  if (startAt && endAt && Date.parse(endAt) <= Date.parse(startAt)) {
    throw new ValidationError('endAt debe ser posterior a startAt');
  }

  // ---- opcionales ----
  const optionalString = (key: string): string | undefined => {
    if (body[key] === undefined) return undefined;
    if (typeof body[key] !== 'string') throw new ValidationError(`${key} debe ser un string`);
    return body[key];
  };

  const capacity =
    body.capacity === undefined
      ? undefined
      : (Number.isInteger(body.capacity) && (body.capacity as number) >= 0
          ? (body.capacity as number)
          : (() => {
              throw new ValidationError('capacity debe ser un número entero no negativo');
            })());

  // En modo completo las validaciones anteriores garantizan title, clubIds,
  // startAt y endAt definidos; en modo parcial solo se incluyen los presentes.
  const result: Partial<EventInput> = {
    title,
    clubIds,
    startAt,
    endAt,
    description: optionalString('description'),
    category: optionalString('category'),
    timeZone: optionalString('timeZone'),
    location: optionalString('location'),
    status: optionalString('status'),
    capacity,
  };

  // Limpia claves con valor undefined para no machacar campos en updates parciales.
  return Object.fromEntries(
    Object.entries(result).filter(([, v]) => v !== undefined)
  ) as unknown as EventInput;
}

// Validación de query params de GET /events.
export function validateListQuery(params: Record<string, string | undefined>): ListEventsQuery {
  const query: ListEventsQuery = {};

  for (const key of ['from', 'to'] as const) {
    const value = params[key];
    if (value !== undefined && value !== '' && !isIsoDate(value)) {
      throw new ValidationError(`${key} debe ser una fecha ISO 8601 válida`);
    }
    if (value) query[key] = value;
  }
  if (query.from && query.to && Date.parse(query.to) < Date.parse(query.from)) {
    throw new ValidationError('to no puede ser anterior a from');
  }

  for (const key of ['clubId', 'category', 'search', 'nextToken'] as const) {
    const value = params[key];
    if (value !== undefined && value !== '') query[key] = value;
  }

  if (params.limit !== undefined && params.limit !== '') {
    const limit = Number(params.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ValidationError('limit debe ser un entero entre 1 y 100');
    }
    query.limit = limit;
  }

  return query;
}

// Decodifica el nextToken opaco (base64 de la ExclusiveStartKey).
export function decodeNextToken(nextToken: string): unknown {
  try {
    return JSON.parse(Buffer.from(nextToken, 'base64').toString('utf8'));
  } catch {
    throw new ValidationError('nextToken no es válido');
  }
}

export function encodeNextToken(lastEvaluatedKey: unknown): string | null {
  if (!lastEvaluatedKey) return null;
  return Buffer.from(JSON.stringify(lastEvaluatedKey), 'utf8').toString('base64');
}
