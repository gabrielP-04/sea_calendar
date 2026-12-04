// Handlers de los cinco endpoints del contrato (sección 6 del README).
// makeHandlers es una fábrica: recibe el EventService, lo que permite
// inyectar un servicio falso en los tests sin tocar DynamoDB.
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import type { EventService } from '../../services/eventService';
import { NotFoundError } from '../../services/eventService';
import { validateListQuery, ValidationError } from '../../validation/eventValidation';
import { ok, created, noContent, badRequest, notFound, serverError } from '../responses';

const parseBody = (event: APIGatewayProxyEventV2): unknown => {
  if (!event.body) return {};
  try {
    return JSON.parse(event.body);
  } catch {
    throw new ValidationError('El body de la petición debe ser JSON válido');
  }
};

// Mapeo de errores del dominio a códigos HTTP del contrato.
function handle(err: unknown): APIGatewayProxyResultV2 {
  if (err instanceof ValidationError) return badRequest(err.message);
  if (err instanceof NotFoundError) return notFound(err.message);
  if (err instanceof Error && err.name === 'ValidationException') {
    return badRequest(err.message);
  }
  console.error(err);
  return serverError();
}

export interface EventHandlers {
  getEvents: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  getEvent: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  createEvent: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  updateEvent: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
  deleteEvent: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyResultV2>;
}

export function makeHandlers(service: EventService): EventHandlers {
  return {
    // GET /events
    async getEvents(event) {
      try {
        const query = validateListQuery(event.queryStringParameters ?? {});
        return ok(await service.list(query));
      } catch (err) {
        return handle(err);
      }
    },

    // GET /events/{id}
    async getEvent(event) {
      try {
        const id = event.pathParameters?.id;
        if (!id) return badRequest('Falta el id del evento');
        return ok(await service.get(id));
      } catch (err) {
        return handle(err);
      }
    },

    // POST /events
    async createEvent(event) {
      try {
        return created(await service.create(parseBody(event)));
      } catch (err) {
        return handle(err);
      }
    },

    // PUT /events/{id}
    async updateEvent(event) {
      try {
        const id = event.pathParameters?.id;
        if (!id) return badRequest('Falta el id del evento');
        return ok(await service.update(id, parseBody(event)));
      } catch (err) {
        return handle(err);
      }
    },

    // DELETE /events/{id}
    async deleteEvent(event) {
      try {
        const id = event.pathParameters?.id;
        if (!id) return badRequest('Falta el id del evento');
        await service.remove(id);
        return noContent();
      } catch (err) {
        return handle(err);
      }
    },
  };
}
