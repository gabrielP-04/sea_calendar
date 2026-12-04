// Router de encuestas. Las rutas con subacción se expresan así:
//   POST   /polls/{id}/vote    (subacción en el path)
//   POST   /polls/{id}/close
// Para Dynamo-local y el dev server se recibe rawPath y se parsea aquí.
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { makePollHandlers, type PollHandlers } from './index';
import { PollService } from '../../services/pollService';
import { PollRepository } from '../../repositories/pollRepository';
import { EventRepository } from '../../repositories/eventRepository';
import { badRequest } from '../responses';

export function createPollRouterHandler(service?: PollService) {
  const handlers: PollHandlers = makePollHandlers(
    service ??
      new PollService(new PollRepository(), async (eventId) => {
        // El enlace opcional con el calendario: la encuesta solo acepta
        // eventId de un evento que exista realmente.
        return !!(await new EventRepository().findById(eventId));
      })
  );

  return async function handler(
    event: APIGatewayProxyEventV2
  ): Promise<APIGatewayProxyResultV2> {
    const method = event.requestContext.http.method;
    // rawPath: /polls, /polls/{id}, /polls/{id}/vote, /polls/{id}/close
    const segments = event.rawPath.split('/').filter(Boolean);

    if (method === 'POST' && segments.length === 1) return handlers.createPoll(event);
    if (method === 'GET' && segments.length === 1) return handlers.listPolls(event);

    if (segments.length >= 2) {
      // Inyecta el id en pathParameters si el runtime no lo hizo (dev server).
      const withId: APIGatewayProxyEventV2 = {
        ...event,
        pathParameters: { ...event.pathParameters, id: decodeURIComponent(segments[1]) },
      };

      if (segments.length === 2) {
        if (method === 'GET') return handlers.getPoll(withId);
        if (method === 'DELETE') return handlers.deletePoll(withId);
      }
      if (segments.length === 3 && method === 'POST') {
        if (segments[2] === 'vote') return handlers.votePoll(withId);
        if (segments[2] === 'close') return handlers.closePoll(withId);
      }
    }

    return badRequest(`Ruta no soportada: ${method} ${event.rawPath}`);
  };
}

export const handler = createPollRouterHandler();
