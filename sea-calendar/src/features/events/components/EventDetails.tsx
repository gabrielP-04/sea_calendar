import type { SEAEvent } from '../../../types/event';
import { getClubById } from '../../../config/clubs';
import { X, MapPin, Tag, Clock, Building2, Pencil, Trash2 } from 'lucide-react';

interface EventDetailsProps {
  event: SEAEvent;
  onClose: () => void;
  onEdit: (event: SEAEvent) => void;
  onDelete: (event: SEAEvent) => void;
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

export function EventDetails({ event, onClose, onEdit, onDelete }: EventDetailsProps) {
  const club = getClubById(event.club);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            {club && (
              <span
                className="px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: club.color }}
              >
                {club.name}
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 className="text-xl font-bold text-gray-900 mb-4">{event.title}</h2>

        <div className="space-y-3 text-sm text-gray-700">
          <div className="flex gap-2">
            <Clock className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
            <div>
              <p>{fmt(event.startDate)}</p>
              <p className="text-gray-400">→ {fmt(event.endDate)}</p>
            </div>
          </div>

          {event.location && (
            <div className="flex gap-2">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
              <span>{event.location}</span>
            </div>
          )}

          {event.category && (
            <div className="flex gap-2">
              <Tag className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
              <span>{event.category}</span>
            </div>
          )}

          {event.description && (
            <div className="flex gap-2">
              <Building2 className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
              <p>{event.description}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100">
          <button
            onClick={() => onEdit(event)}
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Pencil className="w-4 h-4" /> Editar
          </button>
          <button
            onClick={() => onDelete(event)}
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
