export type UserRole = 'admin' | 'member';

export interface MockUser {
  id: string;
  name: string;
  avatar: string;       // initials
  role: UserRole;
  subscribedClubs: string[];   // club ids
  registeredEvents: string[];  // event ids
}
