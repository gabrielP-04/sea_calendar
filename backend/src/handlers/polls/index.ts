// Handlers de los endpoints de encuestas.
// Identidad anónima del MVP:
//   - X-Voter-Id: identificador del usuario (votante y creador).
//   - X-Creator-Token: secreto devuelto al crear, exigido para cerrar/borrar.
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import type { PollService } from '../../services/pollService';
import {
  NotFoundError,
  ConflictError,
  ForbiddenError,
} from '../../services/pollService';
import { ValidationError } from '../../validation/pollValidation';
import { ok, created, noContent, badRequest, notFound, forbidden, conflict, serverError } from '../responses';

const parseBody = (event: APIGatewayProxyEventV2): unknown => {
  if (!event.body) return {};
  try {
    return JSON.parse(event.body);
  } catch {
    throw new ValidationError('El body de la petición debe ser JSON válido');
  }
};

function handle(err: unknown): APIGatewayProxyResultV2 {
  if (err instanceof ValidationError) return badRequest(err.message);
  if (err instanceof NotFoundError) return notFound(err.message);
  if (err instanceof ForbiddenError) return forbidden(err.message);
  if (err instanceof ConflictError) return conflict(err.message);
  console.error(err);
  return serverError();
}

const header = (event: APIGatewayProxyEventV2, name: string): string => {
  const value = event.headers?.[name] ?? event.headers?.[name.toLowerCase()];
  return (value ?? '').trim();
};

export interface PollHandlers {
  createPoll: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  listPolls: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  getPoll: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  votePoll: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  closePoll: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  deletePoll: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
}

export function makePollHandlers(service: PollService): PollHandlers {
  return {
    // POST /polls
    async createPoll(event) {
      try {
        const createdBy = header(event, 'X-Voter-Id');
        if (!createdBy) {
          return badRequest('Falta la cabecera X-Voter-Id (identidad anónima del creador)');
        }
        const { poll, creatorToken } = await service.create(parseBody(event), createdBy);
        // El creatorToken solo se muestra una vez, al crear.
        return created({ poll, creatorToken });
      } catch (err) {
        return handle(err);
      }
    },

    // GET /polls (opcionalmente con ?voterId=, X-Voter-Id y ?eventId=)
    async listPolls(event) {
      try {
        const voterId = event.queryStringParameters?.voterId ?? header(event, 'X-Voter-Id');
        const eventId = event.queryStringParameters?.eventId;
        return ok(await service.list(voterId || undefined, eventId));
      } catch (err) {
        return handle(err);
      }
    },

    // GET /polls/{id}
    async getPoll(event) {
      try {
        const id = event.pathParameters?.id;
        if (!id) return badRequest('Falta el id de la encuesta');
        const voterId = event.queryStringParameters?.voterId ?? header(event, 'X-Voter-Id');
        return ok(await service.get(id, voterId || undefined));
      } catch (err) {
        return handle(err);
      }
    },

    // POST /polls/{id}/vote
    async votePoll(event) {
      try {
        const id = event.pathParameters?.id;
        if (!id) return badRequest('Falta el id de la encuesta');
        // El voterId puede venir en el body o en la cabecera; el body manda.
        const body = parseBody(event);
        const merged =
          typeof body === 'object' && body !== null && !(body as Record<string, unknown>).voterId
            ? { ...(body as Record<string, unknown>), voterId: header(event, 'X-Voter-Id') || undefined }
            : body;
        return ok(await service.vote(id, merged));
      } catch (err) {
        return handle(err);
      }
    },

    // POST /polls/{id}/close
    async closePoll(event) {
      try {
        const id = event.pathParameters?.id;
        if (!id) return badRequest('Falta el id de la encuesta');
        return ok(await service.close(id, header(event, 'X-Creator-Token')));
      } catch (err) {
        return handle(err);
      }
    },

    // DELETE /polls/{id}
    async deletePoll(event) {
      try {
        const id = event.pathParameters?.id;
        if (!id) return badRequest('Falta el id de la encuesta');
        await service.remove(id, header(event, 'X-Creator-Token'));
        return noContent();
      } catch (err) {
        return handle(err);
      }
    },
  };
}
