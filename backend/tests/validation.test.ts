import { describe, it, expect } from 'vitest';
import {
  validateEventInput,
  validateListQuery,
  encodeNextToken,
  decodeNextToken,
  ValidationError,
} from '../src/validation/eventValidation';

const validEvent = () => ({
  title: 'Hackathon SEA',
  clubIds: ['ucm', 'uc3m'],
  startAt: '2026-12-15T10:00:00.000Z',
  endAt: '2026-12-15T18:00:00.000Z',
});

describe('validateEventInput (creación)', () => {
  it('acepta un evento válido y normaliza clubIds duplicados', () => {
    const result = validateEventInput(
      { ...validEvent(), clubIds: ['ucm', 'ucm', 'uc3m'] },
      { partial: false }
    );
    expect(result.title).toBe('Hackathon SEA');
    expect(result.clubIds).toEqual(['ucm', 'uc3m']);
  });

  it('rechaza título vacío', () => {
    expect(() =>
      validateEventInput({ ...validEvent(), title: '   ' }, { partial: false })
    ).toThrowError(ValidationError);
  });

  it('rechaza clubIds vacío o ausente', () => {
    expect(() =>
      validateEventInput({ ...validEvent(), clubIds: [] }, { partial: false })
    ).toThrowError(/clubIds/);
    expect(() => {
      const { clubIds, ...rest } = validEvent();
      validateEventInput(rest, { partial: false });
    }).toThrowError(/clubIds/);
  });

  it('rechaza startAt sin zona horaria explícita', () => {
    expect(() =>
      validateEventInput(
        { ...validEvent(), startAt: '2026-12-15T10:00:00' },
        { partial: false }
      )
    ).toThrowError(/startAt/);
  });

  it('rechaza endAt anterior o igual a startAt', () => {
    expect(() =>
      validateEventInput(
        { ...validEvent(), endAt: '2026-12-15T09:00:00.000Z' },
        { partial: false }
      )
    ).toThrowError(/posterior/);
  });

  it('rechaza capacity no entero o negativo', () => {
    expect(() =>
      validateEventInput({ ...validEvent(), capacity: 10.5 }, { partial: false })
    ).toThrowError(/capacity/);
    expect(() =>
      validateEventInput({ ...validEvent(), capacity: -1 }, { partial: false })
    ).toThrowError(/capacity/);
  });

  it('acepta capacity entero no negativo', () => {
    const result = validateEventInput(
      { ...validEvent(), capacity: 100 },
      { partial: false }
    );
    expect(result.capacity).toBe(100);
  });
});

describe('validateEventInput (actualización parcial)', () => {
  it('permite enviar solo el título', () => {
    const result = validateEventInput({ title: 'Nuevo nombre' }, { partial: true });
    expect(result.title).toBe('Nuevo nombre');
    expect(result.clubIds).toBeUndefined();
  });

  it('valida igualmente los campos presentes en un parche', () => {
    expect(() =>
      validateEventInput({ endAt: 'no-es-fecha' }, { partial: true })
    ).toThrowError(/endAt/);
  });
});

describe('validateListQuery', () => {
  it('parsea un rango válido', () => {
    const query = validateListQuery({
      from: '2026-12-01T00:00:00.000Z',
      to: '2026-12-31T23:59:59.000Z',
      clubId: 'ucm',
      limit: '20',
    });
    expect(query).toEqual({
      from: '2026-12-01T00:00:00.000Z',
      to: '2026-12-31T23:59:59.000Z',
      clubId: 'ucm',
      limit: 20,
    });
  });

  it('rechaza fechas malformadas', () => {
    expect(() => validateListQuery({ from: 'ayer' })).toThrowError(ValidationError);
  });

  it('rechaza to anterior a from', () => {
    expect(() =>
      validateListQuery({
        from: '2026-12-31T00:00:00.000Z',
        to: '2026-12-01T00:00:00.000Z',
      })
    ).toThrowError(/to no puede ser anterior/);
  });

  it('rechaza limit fuera de rango', () => {
    expect(() => validateListQuery({ limit: '0' })).toThrowError(/limit/);
    expect(() => validateListQuery({ limit: '101' })).toThrowError(/limit/);
  });
});

describe('nextToken', () => {
  it('codifica y decodifica de forma idéntica', () => {
    const key = { id: 'abc-123' };
    const token = encodeNextToken(key);
    expect(token).not.toBeNull();
    expect(decodeNextToken(token!)).toEqual(key);
  });

  it('devuelve null sin LastEvaluatedKey', () => {
    expect(encodeNextToken(undefined)).toBeNull();
  });

  it('lanza ValidationError con un token corrupto', () => {
    expect(() => decodeNextToken('$$$no-b64$$$')).toThrowError(ValidationError);
  });
});
