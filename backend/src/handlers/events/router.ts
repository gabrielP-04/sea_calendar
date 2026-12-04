// Router principal: despacha por método HTTP y presencia de {id}
// a los handlers de events/.
// createRouterHandler admite inyectar un EventService (tests, servidor dev).
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { makeHandlers } from './index';
import { EventService } from '../../services/eventService';
import { EventRepository } from '../../repositories/eventRepository';
import { badRequest } from '../responses';

export function createRouterHandler(service?: EventService) {
  const handlers = makeHandlers(service ?? new EventService(new EventRepository()));

  return async function handler(
    event: APIGatewayProxyEventV2
  ): Promise<APIGatewayProxyResultV2> {
    const method = event.requestContext.http.method;
    const hasId = !!event.pathParameters?.id;

    switch (method) {
      case 'GET':
        return hasId ? handlers.getEvent(event) : handlers.getEvents(event);
      case 'POST':
        return hasId ? badRequest('POST no admite id en la ruta') : handlers.createEvent(event);
      case 'PUT':
        return hasId ? handlers.updateEvent(event) : badRequest('Falta el id del evento');
      case 'DELETE':
        return hasId ? handlers.deleteEvent(event) : badRequest('Falta el id del evento');
      default:
        return badRequest(`Método ${method} no permitido`);
    }
  };
}

export const handler = createRouterHandler();
