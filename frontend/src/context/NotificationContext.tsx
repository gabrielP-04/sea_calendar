import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { AppNotification, NotificationType } from '../types/notification';
import type { SEAEvent } from '../types/event';
import type { MockUser } from '../types/user';

interface DispatchPayload {
  event: SEAEvent;
  type: NotificationType;
  subscribers: MockUser[]; // users whose subscribedClubs includes the event's club
}

interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: (userId: string) => number;
  dispatch: (payload: DispatchPayload) => void;
  markRead: (id: string) => void;
  markAllRead: (userId: string) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

function buildNotification(
  userId: string,
  event: SEAEvent,
  type: NotificationType,
): AppNotification {
  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('es-ES', {
      weekday: 'long', day: 'numeric', month: 'long',
    });

  const content: Record<NotificationType, { title: string; body: string }> = {
    new_event: {
      title: `Nuevo evento: ${event.title}`,
      body: `El ${fmtDate(event.startDate)}${event.location ? ` · ${event.location}` : ''}`,
    },
    poll_opened: {
      title: `Vota la fecha: ${event.title}`,
      body: event.poll
        ? `Tienes hasta el ${fmtDate(event.poll.deadline)} para votar.`
        : 'Encuesta de fecha abierta.',
    },
    poll_resolved: {
      title: `Fecha confirmada: ${event.title}`,
      body: `La fecha ganadora es el ${fmtDate(event.startDate)}.`,
    },
  };

  return {
    id: crypto.randomUUID(),
    userId,
    type,
    title: content[type].title,
    body: content[type].body,
    eventId: event.id,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

// Seed a couple of notifications so the UI isn't empty on first load
const SEED: AppNotification[] = [
  {
    id: 'notif-seed-1',
    userId: 'user-1',
    type: 'new_event',
    title: 'Nuevo evento: SEA Summit',
    body: 'El martes 20 · IE University, Madrid',
    eventId: '4',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: 'notif-seed-2',
    userId: 'user-1',
    type: 'poll_opened',
    title: 'Vota la fecha: Hackathon UPM',
    body: 'Tienes hasta el 28 de este mes para votar.',
    eventId: '6',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'notif-seed-3',
    userId: 'user-2',
    type: 'poll_opened',
    title: 'Vota la fecha: Hackathon UPM',
    body: 'Tienes hasta el 28 de este mes para votar.',
    eventId: '6',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED);

  const dispatch = useCallback(({ event, type, subscribers }: DispatchPayload) => {
    const newNotifs = subscribers.map((u) => buildNotification(u.id, event, type));
    console.info(
      `📲 [PUSH] "${event.title}" → ${subscribers.map((u) => u.name).join(', ')}`,
    );
    setNotifications((prev) => [...newNotifs, ...prev]);
  }, []);

  const markRead = useCallback((id: string) =>
    setNotifications((prev) =>
      prev.map((n) => n.id === id ? { ...n, read: true } : n),
    ), []);

  const markAllRead = useCallback((userId: string) =>
    setNotifications((prev) =>
      prev.map((n) => n.userId === userId ? { ...n, read: true } : n),
    ), []);

  const unreadCount = useCallback(
    (userId: string) => notifications.filter((n) => n.userId === userId && !n.read).length,
    [notifications],
  );

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, dispatch, markRead, markAllRead }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
}
