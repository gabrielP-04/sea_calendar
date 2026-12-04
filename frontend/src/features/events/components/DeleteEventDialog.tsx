import type { SEAEvent } from '../../../types/event';
import { AlertTriangle } from 'lucide-react';

interface DeleteEventDialogProps {
  event: SEAEvent;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteEventDialog({ event, onConfirm, onCancel }: DeleteEventDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-red-50 p-2.5 rounded-xl">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Eliminar evento</h2>
        </div>

        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
          ¿Seguro que quieres eliminar <span className="font-semibold text-gray-700">"{event.title}"</span>? Esta acción no se puede deshacer.
        </p>

        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
          <button onClick={onConfirm}
            className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-500 rounded-xl hover:bg-red-600 transition-colors">
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
