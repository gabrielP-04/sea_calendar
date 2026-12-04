import { useNotifications } from '../context/NotificationContext';
import { useUser } from '../context/UserContext';
import { Bell, BellOff, CalendarDays, Vote, CheckCircle2, Check } from 'lucide-react';
import type { AppNotification, NotificationType } from '../types/notification';

interface NotificationsPageProps {
  onEventClick: (eventId: string) => void;
}

const TYPE_META: Record<NotificationType, { icon: typeof Bell; color: string; bg: string }> = {
  new_event:     { icon: CalendarDays, color: 'text-violet-600', bg: 'bg-violet-50' },
  poll_opened:   { icon: Vote,         color: 'text-amber-600',  bg: 'bg-amber-50'  },
  poll_resolved: { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
};

function fmtRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return 'ahora mismo';
  if (mins < 60)  return `hace ${mins} min`;
  if (hours < 24) return `hace ${hours}h`;
  return `hace ${days}d`;
}

function NotifCard({
  notif,
  onRead,
  onEventClick,
}: {
  notif: AppNotification;
  onRead: (id: string) => void;
  onEventClick: (eventId: string) => void;
}) {
  const meta = TYPE_META[notif.type];
  const Icon = meta.icon;

  return (
    <button
      onClick={() => { onRead(notif.id); onEventClick(notif.eventId); }}
      className={`w-full text-left flex gap-3 p-4 rounded-2xl border transition-all hover:shadow-md group ${
        notif.read
          ? 'bg-white/60 border-white/60'
          : 'bg-white/90 border-white/90 shadow-sm'
      }`}
    >
      {/* Icon */}
      <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${meta.bg}`}>
        <Icon className={`w-4 h-4 ${meta.color}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${notif.read ? 'text-gray-500' : 'text-gray-900'}`}>
          {notif.title}
        </p>
        <p className={`text-xs mt-0.5 leading-relaxed ${notif.read ? 'text-gray-400' : 'text-gray-500'}`}>
          {notif.body}
        </p>
        <p className="text-xs text-gray-300 mt-1">{fmtRelative(notif.createdAt)}</p>
      </div>

      {/* Unread dot */}
      <div className="shrink-0 flex items-start pt-1">
        {notif.read
          ? <Check className="w-3.5 h-3.5 text-gray-200" />
          : <span className="w-2 h-2 rounded-full bg-violet-500 mt-0.5" />
        }
      </div>
    </button>
  );
}

export function NotificationsPage({ onEventClick }: NotificationsPageProps) {
  const { user } = useUser();
  const { notifications, markRead, markAllRead } = useNotifications();

  const mine = notifications.filter((n) => n.userId === user.id);
  const unread = mine.filter((n) => !n.read).length;

  return (
    <div className="flex-1 flex flex-col gap-6 min-w-0">
      {/* Header */}
      <div className="flex items-center justify-between pt-2 px-1">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notificaciones</h1>
          {unread > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              {unread} sin leer
            </p>
          )}
        </div>
        {unread > 0 && (
          <button
            onClick={() => markAllRead(user.id)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-violet-600 bg-violet-50 rounded-xl hover:bg-violet-100 transition-colors"
          >
            <Check className="w-3.5 h-3.5" /> Marcar todas como leídas
          </button>
        )}
      </div>

      {/* List */}
      {mine.length === 0 ? (
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-white/80 shadow-sm flex flex-col items-center justify-center py-20 gap-3">
          <BellOff className="w-10 h-10 text-gray-200" />
          <p className="text-gray-400 text-sm">Sin notificaciones por ahora.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {mine.map((n) => (
            <NotifCard
              key={n.id}
              notif={n}
              onRead={markRead}
              onEventClick={onEventClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}
