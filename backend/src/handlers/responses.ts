import type { APIGatewayProxyResultV2 } from 'aws-lambda';

// Respuesta JSON con CORS (la API también lo define, pero cubrimos invocaciones directas).
const respond = (statusCode: number, body?: unknown): APIGatewayProxyResultV2 => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': process.env.CORS_ORIGIN ?? '*',
  },
  body: body === undefined ? '' : JSON.stringify(body),
});

export const ok = (body: unknown) => respond(200, body);
export const created = (body: unknown) => respond(201, body);
export const noContent = () => respond(204);
export const badRequest = (message: string) => respond(400, { message });
export const notFound = (message: string) => respond(404, { message });
export const forbidden = (message: string) => respond(403, { message });
export const conflict = (message: string) => respond(409, { message });
export const serverError = (message = 'Error inesperado del servidor') =>
  respond(500, { message });
