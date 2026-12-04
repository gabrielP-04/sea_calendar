import type { SEAEvent } from '../../../types/event';
import { getClubById, getClubPastel } from '../../../config/clubs';
import { X, MapPin, Tag, Clock, FileText, Pencil, Trash2 } from 'lucide-react';

interface EventDetailsProps {
  event: SEAEvent;
  onClose: () => void;
  onEdit: (event: SEAEvent) => void;
  onDelete: (event: SEAEvent) => void;
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long',
    hour: '2-digit', minute: '2-digit',
  });

export function EventDetails({ event, onClose, onEdit, onDelete }: EventDetailsProps) {
  const clubs = event.clubIds.map((id) => getClubById(id)).filter(Boolean);
  const pastel = getClubPastel(event.clubIds[0]);

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Colored top bar */}
        <div className="h-2 w-full" style={{ backgroundColor: pastel.border }} />

        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            {clubs && clubs.length > 0 && clubs.map((club) => club && (
              <span
                key={club.id}
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: getClubPastel(club.id).bg,
                  color: getClubPastel(club.id).text,
                }}
              >
                {club.name}
              </span>
            ))}
            <button onClick={onClose} className="text-gray-300 hover:text-gray-500 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-5">{event.title}</h2>

          <div className="space-y-3">
            <div className="flex gap-3 items-start">
              <div className="p-1.5 rounded-lg bg-violet-50">
                <Clock className="w-4 h-4 text-violet-500" />
              </div>
              <div className="text-sm text-gray-600">
                <p>{fmt(event.startAt)}</p>
                <p className="text-gray-400 text-xs mt-0.5">hasta {fmt(event.endAt)}</p>
              </div>
            </div>

            {event.location && (
              <div className="flex gap-3 items-center">
                <div className="p-1.5 rounded-lg bg-pink-50">
                  <MapPin className="w-4 h-4 text-pink-500" />
                </div>
                <span className="text-sm text-gray-600">{event.location}</span>
              </div>
            )}

            {event.category && (
              <div className="flex gap-3 items-center">
                <div className="p-1.5 rounded-lg bg-orange-50">
                  <Tag className="w-4 h-4 text-orange-500" />
                </div>
                <span className="text-sm text-gray-600">{event.category}</span>
              </div>
            )}

            {event.description && (
              <div className="flex gap-3 items-start">
                <div className="p-1.5 rounded-lg bg-gray-50">
                  <FileText className="w-4 h-4 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{event.description}</p>
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={() => onEdit(event)}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-violet-600 bg-violet-50 rounded-xl hover:bg-violet-100 transition-colors"
            >
              <Pencil className="w-4 h-4" /> Editar
            </button>
            <button
              onClick={() => onDelete(event)}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-red-500 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
