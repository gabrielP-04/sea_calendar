// Acceso a DynamoDB para encuestas. Tabla con clave compuesta:
//   pk = POLL#<pollId>
//   sk = METADATA | OPTION#<optionId> | VOTE#<voterId>
// La unicidad del voto se garantiza con una escritura condicionada sobre
// attribute_not_exists(pk), que falla si el usuario ya votó.
import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  DeleteItemCommand,
  QueryCommand,
  ScanCommand,
} from '@aws-sdk/client-dynamodb';
import type { Poll, PollOption } from '../types/poll';
import type { AttributeValue } from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = process.env.POLLS_TABLE_NAME ?? 'sea-calendar-polls-dev';

export class ConditionalWriteError extends Error {
  constructor(message = 'La escritura condicionada ha fallado') {
    super(message);
    this.name = 'ConditionalCheckFailedException';
  }
}

// Representación plana de un item de la tabla.
export interface PollItem {
  pk: string;
  sk: string;
  // METADATA
  title?: string;
  description?: string;
  eventId?: string;          // enlace opcional con el calendario
  createdBy?: string;
  createdAt?: string;
  closesAt?: string;
  allowMultiple?: boolean;
  status?: string;
  creatorToken?: string;
  // OPTION
  text?: string;
  // VOTE
  optionIds?: string[];
}

export class PollRepository {
  private client: DynamoDBClient;

  constructor(client?: DynamoDBClient) {
    this.client = client ?? new DynamoDBClient({});
  }

  private async put(item: PollItem, condition?: string): Promise<void> {
    try {
      await this.client.send(
        new PutItemCommand({
          TableName: TABLE_NAME,
          Item: marshall(item, { removeUndefinedValues: true }),
          ConditionExpression: condition,
        })
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'ConditionalCheckFailedException') {
        throw new ConditionalWriteError();
      }
      throw err;
    }
  }

  async savePoll(poll: Poll, creatorToken: string): Promise<void> {
    await this.put({
      pk: `POLL#${poll.id}`,
      sk: 'METADATA',
      title: poll.title,
      description: poll.description,
      eventId: poll.eventId,
      createdBy: poll.createdBy,
      createdAt: poll.createdAt,
      closesAt: poll.closesAt,
      allowMultiple: poll.allowMultiple,
      status: poll.status,
      creatorToken,
    }, 'attribute_not_exists(pk)');
    for (const option of poll.options) {
      await this.put({ pk: `POLL#${poll.id}`, sk: `OPTION#${option.id}`, text: option.text });
    }
  }

  // Devuelve el item METADATA con el creatorToken (uso interno del servicio).
  async findPollItem(id: string): Promise<PollItem | null> {
    const result = await this.client.send(
      new GetItemCommand({ TableName: TABLE_NAME, Key: marshall({ pk: `POLL#${id}`, sk: 'METADATA' }) })
    );
    return result.Item ? (unmarshall(result.Item) as PollItem) : null;
  }

  // Todos los items de una encuesta (metadata + opciones + votos).
  async findPollItems(id: string): Promise<PollItem[]> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'pk = :pk',
        ExpressionAttributeValues: marshall({ ':pk': `POLL#${id}` }),
      })
    );
    return (result.Items ?? []).map((i) => unmarshall(i) as PollItem);
  }

  // Todas las encuestas (metadata) — para el listado.
  async listPollItems(): Promise<PollItem[]> {
    const result = await this.client.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        FilterExpression: '#sk = :sk',
        ExpressionAttributeNames: { '#sk': 'sk' },
        ExpressionAttributeValues: marshall({ ':sk': 'METADATA' }),
      })
    );
    return (result.Items ?? []).map((i) => unmarshall(i) as PollItem);
  }

  // Registra el voto de un usuario. Lanza ConditionalWriteError si ya votó.
  async saveVote(pollId: string, voterId: string, optionIds: string[]): Promise<void> {
    await this.put(
      { pk: `POLL#${pollId}`, sk: `VOTE#${voterId}`, optionIds },
      'attribute_not_exists(pk)'
    );
  }

  async updateStatus(pollId: string, status: 'open' | 'closed'): Promise<void> {
    // Escritura incondicional del METADATA actualizado la gestiona el servicio,
    // que reescribe el item completo a partir de lo leído.
    const existing = await this.findPollItem(pollId);
    if (!existing) return;
    await this.put({ ...existing, status });
  }

  // Borra la encuesta completa (todos los items con ese pk).
  async deletePoll(pollId: string): Promise<boolean> {
    const items = await this.findPollItems(pollId);
    if (items.length === 0) return false;
    for (const item of items) {
      await this.client.send(
        new DeleteItemCommand({
          TableName: TABLE_NAME,
          Key: marshall({ pk: item.pk, sk: item.sk }),
        })
      );
    }
    return true;
  }

  // Reconstrucción del agregado a partir de los items.
  static toPoll(items: PollItem[]): Poll | null {
    const meta = items.find((i) => i.sk === 'METADATA');
    if (!meta) return null;
    const options: PollOption[] = items
      .filter((i) => i.sk.startsWith('OPTION#'))
      .map((i) => ({ id: i.sk.replace('OPTION#', ''), text: i.text ?? '' }));
    return {
      id: meta.pk.replace('POLL#', ''),
      title: meta.title ?? '',
      description: meta.description,
      eventId: meta.eventId,
      createdBy: meta.createdBy ?? '',
      createdAt: meta.createdAt ?? '',
      closesAt: meta.closesAt,
      allowMultiple: !!meta.allowMultiple,
      status: (meta.status as Poll['status']) ?? 'open',
      options,
    };
  }
}

export const pollRepository = new PollRepository();
