import type { PollInput, VoteInput } from '../types/poll';
import { ValidationError } from './eventValidation';

export { ValidationError };

const isIsoDate = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:\d{2})$/.test(value) &&
  !Number.isNaN(Date.parse(value));

// POST /polls — validación del body de creación.
export function validatePollInput(input: unknown): PollInput {
  if (typeof input !== 'object' || input === null) {
    throw new ValidationError('El body de la petición debe ser un objeto JSON válido');
  }
  const body = input as Record<string, unknown>;

  if (typeof body.title !== 'string' || body.title.trim() === '') {
    throw new ValidationError('El título es obligatorio y no puede estar vacío');
  }
  if (body.title.trim().length > 200) {
    throw new ValidationError('El título no puede superar 200 caracteres');
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    throw new ValidationError('La descripción debe ser un string');
  }

  // eventId opcional: si viene, debe ser un string no vacío (la existencia
  // del evento la comprueba el servicio contra la tabla de eventos).
  let eventId: string | undefined;
  if (body.eventId !== undefined && body.eventId !== null && body.eventId !== '') {
    if (typeof body.eventId !== 'string') {
      throw new ValidationError('eventId debe ser un string');
    }
    eventId = body.eventId.trim();
    if (eventId === '') throw new ValidationError('eventId no puede estar vacío');
  }

  if (typeof body.allowMultiple !== 'boolean') {
    throw new ValidationError('allowMultiple debe ser un boolean');
  }

  if (!Array.isArray(body.options)) {
    throw new ValidationError('options debe ser un array de strings');
  }
  const options = body.options.map((o) => (typeof o === 'string' ? o.trim() : ''));
  if (options.length < 2) {
    throw new ValidationError('La encuesta necesita al menos 2 opciones');
  }
  if (options.some((o) => o === '')) {
    throw new ValidationError('Ninguna opción puede estar vacía');
  }
  if (new Set(options).size !== options.length) {
    throw new ValidationError('Las opciones no pueden estar duplicadas');
  }
  if (options.length > 20) {
    throw new ValidationError('No se permiten más de 20 opciones');
  }

  let closesAt: string | undefined;
  if (body.closesAt !== undefined) {
    if (typeof body.closesAt !== 'string' || !isIsoDate(body.closesAt)) {
      throw new ValidationError('closesAt debe ser una fecha ISO 8601 válida');
    }
    if (Date.parse(body.closesAt) <= Date.now()) {
      throw new ValidationError('closesAt debe ser una fecha futura');
    }
    closesAt = body.closesAt;
  }

  return {
    title: body.title.trim(),
    description: body.description as string | undefined,
    eventId,
    allowMultiple: body.allowMultiple,
    options,
    closesAt,
  };
}

// POST /polls/{id}/vote — validación del voto.
export function validateVoteInput(input: unknown): VoteInput {
  if (typeof input !== 'object' || input === null) {
    throw new ValidationError('El body de la petición debe ser un objeto JSON válido');
  }
  const body = input as Record<string, unknown>;

  const voterId = typeof body.voterId === 'string' ? body.voterId.trim() : '';
  if (voterId === '') {
    throw new ValidationError('voterId es obligatorio (identidad anónima)');
  }

  let optionIds: string[];
  if (typeof body.optionId === 'string') {
    optionIds = [body.optionId.trim()];
  } else if (Array.isArray(body.optionIds)) {
    optionIds = (body.optionIds as unknown[]).map((o) => (typeof o === 'string' ? o.trim() : ''));
    if (optionIds.some((o) => o === '')) {
      throw new ValidationError('optionIds no puede contener valores vacíos');
    }
    if (new Set(optionIds).size !== optionIds.length) {
      throw new ValidationError('No puedes votar la misma opción dos veces');
    }
  } else {
    throw new ValidationError('optionId o optionIds es obligatorio');
  }

  if (optionIds.length === 0) {
    throw new ValidationError('Debes elegir al menos una opción');
  }

  return { optionIds, voterId };
}
