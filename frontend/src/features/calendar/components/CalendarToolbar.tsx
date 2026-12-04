import { ChevronLeft, ChevronRight, Plus, SlidersHorizontal } from 'lucide-react';

interface CalendarToolbarProps {
  title: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onCreateEvent: () => void;
}

export function CalendarToolbar({ title, onPrev, onNext, onToday, onCreateEvent }: CalendarToolbarProps) {
  return (
    <div className="flex items-center justify-between mb-5">
      {/* Left: nav */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToday}
          className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
        >
          Hoy
        </button>
        <div className="flex items-center bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <button
            onClick={onPrev}
            className="p-2 hover:bg-gray-50 transition-colors border-r border-gray-200"
            aria-label="Mes anterior"
          >
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          </button>
          <button
            onClick={onNext}
            className="p-2 hover:bg-gray-50 transition-colors"
            aria-label="Mes siguiente"
          >
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </button>
        </div>
        <h2 className="text-lg font-semibold text-gray-800 capitalize ml-1">{title}</h2>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        <button className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
          <SlidersHorizontal className="w-4 h-4" />
          Filtros
        </button>
        <button
          onClick={onCreateEvent}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white rounded-xl shadow-sm transition-colors"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
        >
          <Plus className="w-4 h-4" />
          Crear evento
        </button>
      </div>
    </div>
  );
}
