export type NotificationType = 'new_event' | 'poll_opened' | 'poll_resolved';

export interface AppNotification {
  id: string;
  userId: string;         // destinatario
  type: NotificationType;
  title: string;
  body: string;
  eventId: string;
  read: boolean;
  createdAt: string;      // ISO 8601
}
