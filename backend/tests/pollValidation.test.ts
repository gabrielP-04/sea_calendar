import { describe, it, expect } from 'vitest';
import { validatePollInput, validateVoteInput } from '../src/validation/pollValidation';
import { ValidationError } from '../src/validation/eventValidation';

const validPoll = () => ({
  title: '¿Qué taller preferís?',
  allowMultiple: false,
  options: ['Lean Startup', 'Design Thinking'],
});

describe('validatePollInput', () => {
  it('acepta una encuesta válida', () => {
    const result = validatePollInput(validPoll());
    expect(result.title).toBe('¿Qué taller preferís?');
    expect(result.options).toHaveLength(2);
    expect(result.allowMultiple).toBe(false);
  });

  it('rechaza título vacío', () => {
    expect(() => validatePollInput({ ...validPoll(), title: '  ' })).toThrowError(ValidationError);
  });

  it('rechaza menos de 2 opciones', () => {
    expect(() => validatePollInput({ ...validPoll(), options: ['Solo una'] })).toThrowError(/al menos 2/);
  });

  it('rechaza opciones vacías o duplicadas', () => {
    expect(() => validatePollInput({ ...validPoll(), options: ['A', ''] })).toThrowError(/vacía/);
    expect(() => validatePollInput({ ...validPoll(), options: ['A', 'A'] })).toThrowError(/duplicadas/);
  });

  it('rechaza allowMultiple no boolean', () => {
    expect(() => validatePollInput({ ...validPoll(), allowMultiple: 'si' })).toThrowError(/allowMultiple/);
  });

  it('rechaza closesAt pasado o malformado', () => {
    expect(() =>
      validatePollInput({ ...validPoll(), closesAt: '2020-01-01T00:00:00.000Z' })
    ).toThrowError(/futura/);
    expect(() =>
      validatePollInput({ ...validPoll(), closesAt: 'mañana' })
    ).toThrowError(/ISO/);
  });

  it('acepta closesAt futuro', () => {
    const future = new Date(Date.now() + 86_400_000).toISOString();
    const result = validatePollInput({ ...validPoll(), closesAt: future });
    expect(result.closesAt).toBe(future);
  });
});

describe('validateVoteInput', () => {
  it('acepta un voto simple con optionId', () => {
    const result = validateVoteInput({ optionId: 'op-1', voterId: 'voter-1' });
    expect(result.optionIds).toEqual(['op-1']);
    expect(result.voterId).toBe('voter-1');
  });

  it('acepta un voto múltiple sin duplicados', () => {
    const result = validateVoteInput({ optionIds: ['op-1', 'op-2'], voterId: 'voter-1' });
    expect(result.optionIds).toEqual(['op-1', 'op-2']);
  });

  it('rechaza la misma opción dos veces en el mismo voto', () => {
    expect(() =>
      validateVoteInput({ optionIds: ['op-1', 'op-1'], voterId: 'voter-1' })
    ).toThrowError(/misma opción/);
  });

  it('rechaza voterId vacío', () => {
    expect(() => validateVoteInput({ optionId: 'op-1', voterId: ' ' })).toThrowError(/voterId/);
  });

  it('rechaza si no llega optionId ni optionIds', () => {
    expect(() => validateVoteInput({ voterId: 'voter-1' })).toThrowError(/optionId/);
  });
});
