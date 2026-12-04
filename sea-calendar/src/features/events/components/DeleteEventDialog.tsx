import type { SEAEvent } from '../../../types/event';
import { AlertTriangle } from 'lucide-react';

interface DeleteEventDialogProps {
  event: SEAEvent;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteEventDialog({ event, onConfirm, onCancel }: DeleteEventDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-red-100 p-2 rounded-full">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Eliminar evento</h2>
        </div>

        <p className="text-sm text-gray-600 mb-6">
          ¿Seguro que quieres eliminar <strong>"{event.title}"</strong>? Esta acción no se puede deshacer.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
