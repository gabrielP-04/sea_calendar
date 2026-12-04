// Repositorio de encuestas en memoria compartido por los tests.
// Reproduce la semántica de la tabla pk/sk y la escritura condicionada.
export class InMemoryPollRepo {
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
      // Mismo contrato que DynamoDB: error por nombre.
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
