import type { Club } from '../types/event';

export const CLUBS: Club[] = [
  { id: 'ucm',  name: 'UCM',  color: '#a855f7' },  // purple
  { id: 'upm',  name: 'UPM',  color: '#f97316' },  // orange
  { id: 'uc3m', name: 'UC3M', color: '#ec4899' },  // pink
  { id: 'sea',  name: 'SEA',  color: '#eab308' },  // yellow
];

export const CLUB_PASTEL: Record<string, { bg: string; text: string; border: string }> = {
  ucm:  { bg: '#f3e8ff', text: '#7e22ce', border: '#a855f7' },
  upm:  { bg: '#fff7ed', text: '#c2410c', border: '#f97316' },
  uc3m: { bg: '#fce7f3', text: '#be185d', border: '#ec4899' },
  sea:  { bg: '#fefce8', text: '#a16207', border: '#eab308' },
};

export const getClubById = (id: string): Club | undefined =>
  CLUBS.find((c) => c.id === id);

export const getClubColor = (id: string): string =>
  getClubById(id)?.color ?? '#6b7280';

export const getClubPastel = (id: string) =>
  CLUB_PASTEL[id] ?? { bg: '#f3f4f6', text: '#374151', border: '#9ca3af' };
