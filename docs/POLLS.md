# Encuestas (Polls) — API y diseño

## Decisión de diseño: identidad sin autenticación

El MVP del README no incluye autenticación, pero las encuestas necesitan
identidad (quién vota, quién crea). Solución adoptada, coherente con el resto
del proyecto:

- **`X-Voter-Id`** (cabecera): identificador anónimo del usuario. El frontend
  genera un UUID y lo guarda en `localStorage`.
- **`creatorToken`**: UUID secreto que devuelve `POST /polls` **una sola vez**.
  Quien lo tenga puede cerrar o borrar la encuesta (autorización de creador).

Cuando exista autenticación real, sustituir `X-Voter-Id` por el JWT y derivar
el `creatorToken` del usuario autenticado.

## Modelo de datos

Tabla DynamoDB `sea-calendar-polls-{stage}` con clave compuesta:

| pk | sk | Contenido |
|---|---|---|
| `POLL#<pollId>` | `METADATA` | título, descripción, createdBy, createdAt, closesAt, allowMultiple, status, creatorToken |
| `POLL#<pollId>` | `OPTION#<optionId>` | texto de la opción |
| `POLL#<pollId>` | `VOTE#<voterId>` | optionIds elegidos por ese votante |

La unicidad del voto (un usuario = un item `VOTE#`) se garantiza con una
escritura condicionada `attribute_not_exists(pk)`. El recuento se hace con
un `Query` por `pk` agregando los votos.

## Endpoints

| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| `POST` | `/polls` | Crear (mín. 2 opciones, `X-Voter-Id` obligatorio). Devuelve `{ poll, creatorToken }` | 201, 400 |
| `GET` | `/polls` | Listar con recuentos (opcional `?voterId=`) | 200 |
| `GET` | `/polls/{id}` | Detalle: votos por opción, total y `myVote` si hay `voterId` | 200, 404 |
| `POST` | `/polls/{id}/vote` | Votar (`{optionId}` o `{optionIds}`, `X-Voter-Id`) | 200, 400, 404, 409 |
| `POST` | `/polls/{id}/close` | Cerrar (solo creador, `X-Creator-Token`) | 200, 403, 404 |
| `DELETE` | `/polls/{id}` | Borrar (solo creador, `X-Creator-Token`) | 204, 403, 404 |

### Reglas de votación

- Encuesta cerrada (explícita o por `closesAt` vencido) → 409.
- Selección única: enviar varias opciones → 409.
- Selección múltiple: la misma opción dos veces en el mismo voto → 400.
- Votar una opción ajena a la encuesta → 409.
- Un usuario que ya votó vuelve a votar → 409 (escritura condicionada).

## Cómo probarlo en local

```bash
cd backend && npm run dev
# luego con curl o la colección de Postman (docs/sea-calendar.postman_collection.json)
```
