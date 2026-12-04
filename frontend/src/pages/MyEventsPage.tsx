import { useMemo } from 'react';
import { useUser } from '../context/UserContext';
import { useEvents } from '../features/calendar/hooks/useEvents';
import { getClubById, getClubPastel } from '../config/clubs';
import { Clock, MapPin, Tag, CalendarDays, Vote } from 'lucide-react';
import type { SEAEvent } from '../types/event';

interface MyEventsPageProps {
  onEventClick: (event: SEAEvent) => void;
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

function isPast(iso: string) {
  return new Date(iso) < new Date();
}

export function MyEventsPage({ onEventClick }: MyEventsPageProps) {
  const { user } = useUser();
  const { events } = useEvents();

  const myEvents = useMemo(
    () => events.filter((e) => user.registeredEvents.includes(e.id)),
    [events, user.registeredEvents],
  );

  const upcoming = myEvents.filter((e) => !isPast(e.endDate))
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  const past = myEvents.filter((e) => isPast(e.endDate))
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

  return (
    <div className="flex-1 flex flex-col gap-6 min-w-0">
      <div className="pt-2 px-1">
        <h1 className="text-2xl font-bold text-gray-800">Mis eventos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Tienes {upcoming.length} evento{upcoming.length !== 1 ? 's' : ''} próximo{upcoming.length !== 1 ? 's' : ''}
        </p>
      </div>

      {myEvents.length === 0 ? (
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-white/80 shadow-sm flex flex-col items-center justify-center py-20 gap-3">
          <CalendarDays className="w-10 h-10 text-gray-200" />
          <p className="text-gray-400 text-sm">No te has inscrito a ningún evento aún.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {upcoming.length > 0 && (
            <Section title="Próximos" events={upcoming} onEventClick={onEventClick} />
          )}
          {past.length > 0 && (
            <Section title="Pasados" events={past} onEventClick={onEventClick} dim />
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title, events, onEventClick, dim = false,
}: {
  title: string;
  events: SEAEvent[];
  onEventClick: (e: SEAEvent) => void;
  dim?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1 mb-3">{title}</p>
      <div className="flex flex-col gap-3">
        {events.map((event) => (
          <EventRow key={event.id} event={event} onEventClick={onEventClick} dim={dim} />
        ))}
      </div>
    </div>
  );
}

function EventRow({
  event, onEventClick, dim,
}: {
  event: SEAEvent;
  onEventClick: (e: SEAEvent) => void;
  dim: boolean;
}) {
  const pastel = getClubPastel(event.club);
  const club = getClubById(event.club);
  const hasPoll = !!event.poll;
  const pollOpen = hasPoll && !event.poll!.resolved && new Date(event.poll!.deadline) > new Date();

  return (
    <button
      onClick={() => onEventClick(event)}
      className={`w-full text-left bg-white/80 backdrop-blur-sm rounded-2xl border border-white/80 shadow-sm hover:shadow-md transition-all p-4 flex gap-4 items-start group ${dim ? 'opacity-60' : ''}`}
    >
      {/* Date block */}
      <div
        className="shrink-0 w-14 rounded-xl flex flex-col items-center justify-center py-2.5 gap-0.5"
        style={{ backgroundColor: pastel.bg }}
      >
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: pastel.text }}>
          {new Date(event.startDate).toLocaleDateString('es-ES', { month: 'short' })}
        </span>
        <span className="text-2xl font-bold leading-none" style={{ color: pastel.text }}>
          {new Date(event.startDate).getDate()}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-bold text-gray-900 truncate">{event.title}</span>
          {pollOpen && (
            <span className="shrink-0 flex items-center gap-1 text-xs font-medium text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">
              <Vote className="w-3 h-3" /> Votación abierta
            </span>
          )}
          {hasPoll && event.poll!.resolved && (
            <span className="shrink-0 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              Fecha fijada
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <Clock className="w-3 h-3" />
            {fmtTime(event.startDate)} – {fmtTime(event.endDate)}
          </span>
          {event.location && (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <MapPin className="w-3 h-3" /> {event.location}
            </span>
          )}
          {event.category && (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Tag className="w-3 h-3" /> {event.category}
            </span>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-1">{fmtDate(event.startDate)}</p>
      </div>

      {/* Club badge */}
      {club && (
        <span
          className="shrink-0 self-center text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ backgroundColor: pastel.bg, color: pastel.text }}
        >
          {club.name}
        </span>
      )}
    </button>
  );
}
