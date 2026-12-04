import type { MockUser } from '../types/user';

export const MOCK_USERS: MockUser[] = [
  {
    id: 'user-1',
    name: 'Ana García',
    avatar: 'AG',
    role: 'admin',
    subscribedClubs: ['ucm', 'upm', 'uc3m', 'sea'],
    registeredEvents: ['1', '2', '4', '6'],
  },
  {
    id: 'user-2',
    name: 'Carlos López',
    avatar: 'CL',
    role: 'member',
    subscribedClubs: ['upm'],
    registeredEvents: ['2', '6'],
  },
];
