// Lógica de negocio de encuestas: creación, recuento, votación y autorización.
import { randomUUID } from 'node:crypto';
import type { Poll, PollInput, PollResults, VoteInput } from '../types/poll';
import {
  PollRepository,
  type PollItem,
  ConditionalWriteError,
} from '../repositories/pollRepository';
import { validatePollInput, validateVoteInput, ValidationError } from '../validation/pollValidation';

export class NotFoundError extends Error {}
export class ConflictError extends Error {}      // voto duplicado / encuesta cerrada
export class ForbiddenError extends Error {}    // creatorToken incorrecto

const nowIso = () => new Date().toISOString();

export class PollService {
  // eventExists permite validar el enlace opcional con el calendario sin
  // acoplar el servicio a DynamoDB de eventos (se inyecta en el wiring).
  constructor(
    private repo: PollRepository,
    private eventExists?: (id: string) => Promise<boolean>
  ) {}

  // ---- creación ----
  async create(input: unknown, createdBy: string): Promise<{ poll: Poll; creatorToken: string }> {
    const validated = validatePollInput(input);

    // Si la encuesta se asocia a un evento, ese evento debe existir.
    if (validated.eventId) {
      const exists = this.eventExists
        ? await this.eventExists(validated.eventId)
        : true;
      if (!exists) {
        throw new ValidationError(`El evento ${validated.eventId} no existe`);
      }
    }

    const creatorToken = randomUUID();
    const poll: Poll = {
      id: randomUUID(),
      title: validated.title,
      description: validated.description,
      eventId: validated.eventId,
      createdBy,
      createdAt: nowIso(),
      closesAt: validated.closesAt,
      allowMultiple: validated.allowMultiple,
      status: 'open',
      options: validated.options.map((text) => ({ id: randomUUID(), text })),
    };
    await this.repo.savePoll(poll, creatorToken);
    return { poll, creatorToken };
  }

  // ---- listado y detalle con recuento ----
  // eventId opcional: filtra las encuestas asociadas a un evento.
  async list(voterId?: string, eventId?: string): Promise<PollResults[]> {
    const metas = await this.repo.listPollItems();
    const results: PollResults[] = [];
    for (const meta of metas) {
      const id = meta.pk.replace('POLL#', '');
      const detail = await this.get(id, voterId).catch(() => null);
      if (!detail) continue;
      if (eventId && detail.eventId !== eventId) continue;
      results.push(detail);
    }
    // Más recientes primero.
    results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return results;
  }

  async get(id: string, voterId?: string): Promise<PollResults> {
    const items = await this.repo.findPollItems(id);
    const poll = PollRepository.toPoll(items);
    if (!poll) throw new NotFoundError(`No existe la encuesta ${id}`);

    const votes = items.filter((i) => i.sk.startsWith('VOTE#'));
    const counts = new Map<string, number>();
    let total = 0;
    for (const vote of votes) {
      for (const optionId of vote.optionIds ?? []) {
        counts.set(optionId, (counts.get(optionId) ?? 0) + 1);
        total++;
      }
    }

    const results: PollResults = {
      ...this.withEffectiveStatus(poll),
      options: poll.options.map((o) => ({
        id: o.id,
        text: o.text,
        votes: counts.get(o.id) ?? 0,
      })),
      totalVotes: total,
    };

    if (voterId) {
      const mine = votes.find((v) => v.sk === `VOTE#${voterId}`);
      if (mine) {
        results.myVote = { voterId, optionIds: mine.optionIds ?? [] };
      }
    }

    return results;
  }

  // ---- votación ----
  async vote(id: string, input: unknown): Promise<PollResults> {
    const vote = validateVoteInput(input);
    const items = await this.repo.findPollItems(id);
    const poll = PollRepository.toPoll(items);
    if (!poll) throw new NotFoundError(`No existe la encuesta ${id}`);

    const status = this.withEffectiveStatus(poll).status;
    if (status !== 'open') {
      throw new ConflictError('La encuesta está cerrada y no admite votos');
    }

    const validIds = new Set(poll.options.map((o) => o.id));
    for (const optionId of vote.optionIds) {
      if (!validIds.has(optionId)) {
        throw new ConflictError(`La opción ${optionId} no pertenece a esta encuesta`);
      }
    }
    if (!poll.allowMultiple && vote.optionIds.length > 1) {
      throw new ConflictError('Esta encuesta solo admite una opción; se recibieron varias');
    }

    // Un usuario, un voto: la escritura condicionada falla si ya votó.
    try {
      await this.repo.saveVote(id, vote.voterId, vote.optionIds);
    } catch (err) {
      if (
        err instanceof ConditionalWriteError ||
        (err instanceof Error && err.name === 'ConditionalCheckFailedException')
      ) {
        throw new ConflictError('Este usuario ya ha votado en esta encuesta');
      }
      throw err;
    }

    return this.get(id, vote.voterId);
  }

  // ---- cierre (solo el creador) ----
  async close(id: string, creatorToken: string): Promise<PollResults> {
    const meta = await this.repo.findPollItem(id);
    if (!meta) throw new NotFoundError(`No existe la encuesta ${id}`);
    this.assertCreator(meta, creatorToken);
    await this.repo.updateStatus(id, 'closed');
    return this.get(id);
  }

  // ---- borrado (solo el creador) ----
  async remove(id: string, creatorToken: string): Promise<void> {
    const meta = await this.repo.findPollItem(id);
    if (!meta) throw new NotFoundError(`No existe la encuesta ${id}`);
    this.assertCreator(meta, creatorToken);
    const deleted = await this.repo.deletePoll(id);
    if (!deleted) throw new NotFoundError(`No existe la encuesta ${id}`);
  }

  // ---- helpers ----
  private assertCreator(meta: PollItem, creatorToken: string): void {
    if (!creatorToken || creatorToken !== meta.creatorToken) {
      throw new ForbiddenError('Solo el creador puede realizar esta acción');
    }
  }

  // Una encuesta con closesAt vencido se considera cerrada aunque nadie la cerrara.
  private withEffectiveStatus(poll: Poll): Poll {
    if (poll.status === 'closed') return poll;
    if (poll.closesAt && Date.parse(poll.closesAt) <= Date.now()) {
      return { ...poll, status: 'closed' };
    }
    return poll;
  }
}
