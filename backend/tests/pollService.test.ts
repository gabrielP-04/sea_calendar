import { describe, it, expect, beforeEach } from 'vitest';
import { PollService, NotFoundError, ConflictError, ForbiddenError } from '../src/services/pollService';
import type { PollRepository, PollItem } from '../src/repositories/pollRepository';

// Repositorio en memoria con la semántica pk/sk y escritura condicionada.
class InMemoryPollRepo implements Pick<PollRepository, keyof PollRepository> {
  polls = new Map<string, { poll: any; creatorToken: string; votes: Map<string, string[]> }>();

  async savePoll(poll: any, creatorToken: string) {
    this.polls.set(poll.id, { poll, creatorToken, votes: new Map() });
  }
  async findPollItem(id: string) {
    const row = this.polls.get(id);
    return row ? { pk: `POLL#${id}`, sk: 'METADATA', ...row.poll, creatorToken: row.creatorToken } : null;
  }
  async findPollItems(id: string) {
    const row = this.polls.get(id);
    if (!row) return [];
    return [
      { pk: `POLL#${id}`, sk: 'METADATA', ...row.poll, creatorToken: row.creatorToken },
      ...row.poll.options.map((o: any) => ({ pk: `POLL#${id}`, sk: `OPTION#${o.id}`, text: o.text })),
      ...[...row.votes.entries()].map(([voterId, optionIds]) => ({
        pk: `POLL#${id}`, sk: `VOTE#${voterId}`, optionIds,
      })),
    ];
  }
  async listPollItems() {
    return [...this.polls.values()].map((row) => ({
      pk: `POLL#${row.poll.id}`, sk: 'METADATA', ...row.poll, creatorToken: row.creatorToken,
    }));
  }
  async saveVote(pollId: string, voterId: string, optionIds: string[]) {
    const row = this.polls.get(pollId);
    if (!row || row.votes.has(voterId)) {
      const err = new Error('conditional');
      err.name = 'ConditionalCheckFailedException';
      throw err;
    }
    row.votes.set(voterId, [...optionIds]);
  }
  async updateStatus(pollId: string, status: 'open' | 'closed') {
    const row = this.polls.get(pollId);
    if (row) row.poll.status = status;
  }
  async deletePoll(pollId: string) {
    return this.polls.delete(pollId);
  }
}

const validPollBody = () => ({
  title: '¿Qué taller preferís?',
  allowMultiple: false,
  options: ['Lean Startup', 'Design Thinking'],
});

let repo: InMemoryPollRepo;
let service: PollService;

beforeEach(() => {
  repo = new InMemoryPollRepo();
  service = new PollService(repo as unknown as PollRepository);
});

describe('PollService.create', () => {
  it('crea la encuesta con id, opciones y creatorToken', async () => {
    const { poll, creatorToken } = await service.create(validPollBody(), 'creator-1');
    expect(poll.id).toMatch(/[0-9a-f-]{36}/);
    expect(poll.options).toHaveLength(2);
    expect(poll.status).toBe('open');
    expect(creatorToken).toMatch(/[0-9a-f-]{36}/);
  });

  it('rechaza menos de 2 opciones', async () => {
    await expect(
      service.create({ ...validPollBody(), options: ['Una'] }, 'creator-1')
    ).rejects.toThrowError(/al menos 2/);
  });
});

describe('PollService.get / list (recuento)', () => {
  it('cuenta votos por opción, total y myVote', async () => {
    const { poll } = await service.create(validPollBody(), 'creator-1');
    await service.vote(poll.id, { optionId: poll.options[0].id, voterId: 'v1' });
    await service.vote(poll.id, { optionId: poll.options[0].id, voterId: 'v2' });

    const detail = await service.get(poll.id, 'v1');
    expect(detail.options[0].votes).toBe(2);
    expect(detail.options[1].votes).toBe(0);
    expect(detail.totalVotes).toBe(2);
    expect(detail.myVote?.optionIds).toEqual([poll.options[0].id]);

    const list = await service.list('v2');
    expect(list).toHaveLength(1);
    expect(list[0].totalVotes).toBe(2);
  });
});

describe('PollService.vote — reglas de voto', () => {
  it('un usuario no puede votar dos veces', async () => {
    const { poll } = await service.create(validPollBody(), 'creator-1');
    await service.vote(poll.id, { optionId: poll.options[0].id, voterId: 'v1' });
    await expect(
      service.vote(poll.id, { optionId: poll.options[1].id, voterId: 'v1' })
    ).rejects.toThrowError(ConflictError);
  });

  it('en selección única no se pueden enviar varias opciones', async () => {
    const { poll } = await service.create(validPollBody(), 'creator-1');
    await expect(
      service.vote(poll.id, { optionIds: [poll.options[0].id, poll.options[1].id], voterId: 'v1' })
    ).rejects.toThrowError(/solo admite una opción/);
  });

  it('en selección múltiple un voto admite varias opciones distintas', async () => {
    const { poll } = await service.create(
      { ...validPollBody(), allowMultiple: true },
      'creator-1'
    );
    const result = await service.vote(poll.id, {
      optionIds: [poll.options[0].id, poll.options[1].id],
      voterId: 'v1',
    });
    expect(result.totalVotes).toBe(2);
    expect(result.myVote?.optionIds).toHaveLength(2);
  });

  it('la misma opción no puede aparecer duplicada en un voto múltiple', async () => {
    const { poll } = await service.create(
      { ...validPollBody(), allowMultiple: true },
      'creator-1'
    );
    await expect(
      service.vote(poll.id, { optionIds: [poll.options[0].id, poll.options[0].id], voterId: 'v1' })
    ).rejects.toThrowError(/misma opción dos veces/);
  });

  it('no se puede votar una opción ajena a la encuesta', async () => {
    const { poll } = await service.create(validPollBody(), 'creator-1');
    await expect(
      service.vote(poll.id, { optionId: 'otra-opcion', voterId: 'v1' })
    ).rejects.toThrowError(/no pertenece/);
  });

  it('no se puede votar en una encuesta cerrada', async () => {
    const { poll, creatorToken } = await service.create(validPollBody(), 'creator-1');
    await service.close(poll.id, creatorToken);
    await expect(
      service.vote(poll.id, { optionId: poll.options[0].id, voterId: 'v1' })
    ).rejects.toThrowError(/cerrada/);
  });
});

describe('PollService — cierre automático por fecha', () => {
  it('una encuesta con closesAt vencido figura como cerrada', async () => {
    const closesAt = new Date(Date.now() - 1000).toISOString();
    // creamos directamente con fecha pasada via repo (create la validaría como futura)
    const { poll } = await service.create(validPollBody(), 'creator-1');
    const row = repo.polls.get(poll.id)!;
    row.poll.closesAt = closesAt;

    const detail = await service.get(poll.id);
    expect(detail.status).toBe('closed');
    await expect(
      service.vote(poll.id, { optionId: poll.options[0].id, voterId: 'v1' })
    ).rejects.toThrowError(/cerrada/);
  });
});

describe('PollService.close / remove — autorización', () => {
  it('solo el creador (con token) puede cerrar', async () => {
    const { poll, creatorToken } = await service.create(validPollBody(), 'creator-1');

    await expect(service.close(poll.id, 'token-falso')).rejects.toThrowError(ForbiddenError);
    const closed = await service.close(poll.id, creatorToken);
    expect(closed.status).toBe('closed');
  });

  it('solo el creador (con token) puede borrar', async () => {
    const { poll, creatorToken } = await service.create(validPollBody(), 'creator-1');

    await expect(service.remove(poll.id, 'token-falso')).rejects.toThrowError(ForbiddenError);
    await expect(service.remove(poll.id, creatorToken)).resolves.toBeUndefined();
    await expect(service.get(poll.id)).rejects.toThrowError(NotFoundError);
  });

  it('cerrar o borrar una encuesta inexistente da 404', async () => {
    await expect(service.close('no-existe', 'x')).rejects.toThrowError(NotFoundError);
    await expect(service.remove('no-existe', 'x')).rejects.toThrowError(NotFoundError);
  });
});

describe('PollService — enlace opcional con eventos (eventId)', () => {
  const knownEvents = new Set(['evento-1']);

  let makeService = () => {
    const r = new InMemoryPollRepo();
    const svc = new PollService(r as unknown as PollRepository, (id) =>
      Promise.resolve(knownEvents.has(id))
    );
    return { r, svc };
  };

  it('una encuesta sin eventId es independiente y se crea bien', async () => {
    const { svc } = makeService();
    const { poll } = await svc.create(validPollBody(), 'creator-1');
    expect(poll.eventId).toBeUndefined();
    expect(poll.id).toMatch(/[0-9a-f-]{36}/);
  });

  it('acepta un eventId cuyo evento existe', async () => {
    const { svc } = makeService();
    const { poll } = await svc.create(
      { ...validPollBody(), eventId: 'evento-1' },
      'creator-1'
    );
    expect(poll.eventId).toBe('evento-1');

    const detail = await svc.get(poll.id);
    expect(detail.eventId).toBe('evento-1');
  });

  it('rechaza un eventId cuyo evento no existe (400)', async () => {
    const { svc } = makeService();
    await expect(
      svc.create({ ...validPollBody(), eventId: 'evento-fantasma' }, 'creator-1')
    ).rejects.toThrowError(/no existe/);
  });

  it('list filtra por eventId y las independientes quedan fuera', async () => {
    const { svc } = makeService();
    await svc.create({ ...validPollBody(), eventId: 'evento-1' }, 'creator-1');
    await svc.create(validPollBody(), 'creator-1');

    const ofEvent = await svc.list(undefined, 'evento-1');
    expect(ofEvent).toHaveLength(1);
    expect(ofEvent[0].eventId).toBe('evento-1');

    const all = await svc.list();
    expect(all).toHaveLength(2);
  });

  it('eventId vacío o no string se rechaza en validación', async () => {
    const { svc } = makeService();
    await expect(
      svc.create({ ...validPollBody(), eventId: '   ' }, 'creator-1')
    ).rejects.toThrowError(/eventId/);
    await expect(
      svc.create({ ...validPollBody(), eventId: 42 }, 'creator-1')
    ).rejects.toThrowError(/eventId/);
  });
});
