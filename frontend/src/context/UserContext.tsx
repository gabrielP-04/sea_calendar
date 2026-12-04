import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { MockUser } from '../types/user';
import { MOCK_USERS } from '../mocks/users';

interface UserContextValue {
  user: MockUser;
  allUsers: MockUser[];
  switchUser: (id: string) => void;
  subscribeToClub: (clubId: string) => void;
  unsubscribeFromClub: (clubId: string) => void;
  registerToEvent: (eventId: string) => void;
  unregisterFromEvent: (eventId: string) => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<MockUser[]>(MOCK_USERS);
  const [activeId, setActiveId] = useState<string>(MOCK_USERS[0].id);

  const user = users.find((u) => u.id === activeId)!;

  const updateUser = (patch: Partial<MockUser>) =>
    setUsers((prev) => prev.map((u) => u.id === activeId ? { ...u, ...patch } : u));

  const switchUser = (id: string) => setActiveId(id);

  const subscribeToClub = (clubId: string) => {
    if (user.subscribedClubs.includes(clubId)) return;
    updateUser({ subscribedClubs: [...user.subscribedClubs, clubId] });
  };

  const unsubscribeFromClub = (clubId: string) =>
    updateUser({ subscribedClubs: user.subscribedClubs.filter((c) => c !== clubId) });

  const registerToEvent = (eventId: string) => {
    if (user.registeredEvents.includes(eventId)) return;
    updateUser({ registeredEvents: [...user.registeredEvents, eventId] });
  };

  const unregisterFromEvent = (eventId: string) =>
    updateUser({ registeredEvents: user.registeredEvents.filter((e) => e !== eventId) });

  return (
    <UserContext.Provider value={{
      user, allUsers: users, switchUser,
      subscribeToClub, unsubscribeFromClub,
      registerToEvent, unregisterFromEvent,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used inside UserProvider');
  return ctx;
}
