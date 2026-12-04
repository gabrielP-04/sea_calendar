import { ChevronLeft, ChevronRight, CalendarDays, Plus } from 'lucide-react';

interface CalendarToolbarProps {
  title: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onCreateEvent: () => void;
}

export function CalendarToolbar({ title, onPrev, onNext, onToday, onCreateEvent }: CalendarToolbarProps) {
  return (
    <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Mes anterior"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>

        <h2 className="text-xl font-semibold text-gray-800 min-w-[160px] text-center capitalize">
          {title}
        </h2>

        <button
          onClick={onNext}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>

        <button
          onClick={onToday}
          className="ml-2 flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <CalendarDays className="w-4 h-4" />
          Hoy
        </button>
      </div>

      <button
        onClick={onCreateEvent}
        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Nuevo evento
      </button>
    </div>
  );
}
