// Capa de acceso a DynamoDB. Los handlers y el servicio no conocen AWS SDK.
import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  DeleteItemCommand,
  ScanCommand,
  type AttributeValue,
} from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';
import type { Event, EventInput, ListEventsQuery, ListEventsResult } from '../types/event';
import { encodeNextToken, decodeNextToken } from '../validation/eventValidation';

const TABLE_NAME = process.env.EVENTS_TABLE_NAME ?? 'sea-calendar-events-dev';

export class EventRepository {
  private client: DynamoDBClient;

  constructor(client?: DynamoDBClient) {
    this.client = client ?? new DynamoDBClient({});
  }

  async save(event: Event): Promise<void> {
    await this.client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall(event, { removeUndefinedValues: true }),
      })
    );
  }

  async findById(id: string): Promise<Event | null> {
    const result = await this.client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ id }),
      })
    );
    return result.Item ? (unmarshall(result.Item) as Event) : null;
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.client.send(
      new DeleteItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ id }),
        // ReturnValues=ALL_OLD permite saber si existía el ítem
        ReturnValues: 'ALL_OLD',
      })
    );
    return !!result.Attributes;
  }

  // Listado con filtros. Usa Scan sobre la tabla; los filtros de rango y club
  // se aplican con FilterExpression.
  async list(query: ListEventsQuery): Promise<ListEventsResult> {
    const filterExpressions: string[] = [];
    const expressionValues: Record<string, unknown> = {};
    const expressionNames: Record<string, string> = {};

    if (query.from) {
      filterExpressions.push('#startAt >= :from');
      expressionNames['#startAt'] = 'startAt';
      expressionValues[':from'] = query.from;
    }
    if (query.to) {
      filterExpressions.push('#startAt <= :to');
      expressionNames['#startAt'] = 'startAt';
      expressionValues[':to'] = query.to;
    }
    if (query.clubId) {
      filterExpressions.push('contains(#clubIds, :clubId)');
      expressionNames['#clubIds'] = 'clubIds';
      expressionValues[':clubId'] = query.clubId;
    }
    if (query.category) {
      filterExpressions.push('#category = :category');
      expressionNames['#category'] = 'category';
      expressionValues[':category'] = query.category;
    }
    if (query.search) {
      filterExpressions.push('contains(#title, :search)');
      expressionNames['#title'] = 'title';
      expressionValues[':search'] = query.search;
    }

    const result = await this.client.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        // clubIds se guarda como Set de strings en DynamoDB; contains funciona
        // igual sobre sets. Los enteros se serializan con marshall.
        FilterExpression: filterExpressions.length ? filterExpressions.join(' AND ') : undefined,
        ExpressionAttributeNames: Object.keys(expressionNames).length ? expressionNames : undefined,
        ExpressionAttributeValues: Object.keys(expressionValues).length
          ? marshall(expressionValues)
          : undefined,
        Limit: query.limit,
        // LastEvaluatedKey ya viene en formato AttributeValue JSON, así que
        // el token codificado se puede pasar directamente como ExclusiveStartKey.
        ExclusiveStartKey: query.nextToken
          ? (decodeNextToken(query.nextToken) as Record<string, AttributeValue>)
          : undefined,
      })
    );

    const items = (result.Items ?? []).map((item) => unmarshall(item) as Event);
    // Orden cronológica por startAt.
    items.sort((a, b) => a.startAt.localeCompare(b.startAt));

    return {
      items,
      nextToken: encodeNextToken(result.LastEvaluatedKey),
    };
  }
}

export const eventRepository = new EventRepository();
