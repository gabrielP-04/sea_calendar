import type { Club } from '../types/event';

export const CLUBS: Club[] = [
  { id: 'ucm',  name: 'UCM',  color: '#2563eb' },
  { id: 'upm',  name: 'UPM',  color: '#16a34a' },
  { id: 'uc3m', name: 'UC3M', color: '#dc2626' },
  { id: 'sea',  name: 'SEA',  color: '#9333ea' },
];

export const getClubById = (id: string): Club | undefined =>
  CLUBS.find((c) => c.id === id);

export const getClubColor = (id: string): string =>
  getClubById(id)?.color ?? '#6b7280';
