import type { SEAEvent } from '../../../types/event';
import { getClubById } from '../../../config/clubs';
import { MapPin, Clock } from 'lucide-react';

interface EventCardProps {
  event: SEAEvent;
  onClick: (event: SEAEvent) => void;
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

export function EventCard({ event, onClick }: EventCardProps) {
  // Color del club principal (el primero de clubIds).
  const club = getClubById(event.clubIds[0]);

  return (
    <div
      onClick={() => onClick(event)}
      className="rounded-lg p-3 cursor-pointer hover:opacity-90 transition-opacity text-white text-sm"
      style={{ backgroundColor: club?.color ?? '#6b7280' }}
    >
      <p className="font-semibold truncate">{event.title}</p>
      <div className="flex items-center gap-1 mt-1 opacity-90 text-xs">
        <Clock className="w-3 h-3" />
        <span>{fmt(event.startAt)} – {fmt(event.endAt)}</span>
      </div>
      {event.location && (
        <div className="flex items-center gap-1 mt-0.5 opacity-80 text-xs">
          <MapPin className="w-3 h-3" />
          <span className="truncate">{event.location}</span>
        </div>
      )}
    </div>
  );
}
