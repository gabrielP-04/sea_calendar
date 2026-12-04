import { useState, useEffect } from 'react';
import type { SEAEvent } from '../../../types/event';
import { CLUBS } from '../../../config/clubs';
import { X } from 'lucide-react';

interface EventFormProps {
  initial?: SEAEvent | null;
  onSubmit: (data: Omit<SEAEvent, 'id'>) => Promise<void>;
  onClose: () => void;
}

const toInputValue = (iso: string) => iso ? iso.slice(0, 16) : '';
const toISO = (local: string) => local ? new Date(local).toISOString() : '';

export function EventForm({ initial, onSubmit, onClose }: EventFormProps) {
  const [form, setForm] = useState({
    title: '',
    club: '',
    startDate: '',
    endDate: '',
    description: '',
    location: '',
    category: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title,
        club: initial.club,
        startDate: toInputValue(initial.startDate),
        endDate: toInputValue(initial.endDate),
        description: initial.description ?? '',
        location: initial.location ?? '',
        category: initial.category ?? '',
      });
    }
  }, [initial]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'El título es obligatorio.';
    if (!form.club) e.club = 'Selecciona un club.';
    if (!form.startDate) e.startDate = 'La fecha de inicio es obligatoria.';
    if (!form.endDate) e.endDate = 'La fecha de fin es obligatoria.';
    if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate)) {
      e.endDate = 'La fecha de fin debe ser posterior a la de inicio.';
    }
    return e;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        club: form.club,
        startDate: toISO(form.startDate),
        endDate: toISO(form.endDate),
        description: form.description.trim() || undefined,
        location: form.location.trim() || undefined,
        category: form.category.trim() || undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const Field = ({ label, name, type = 'text', required = false }: { label: string; name: string; type?: string; required?: boolean }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={(form as Record<string, string>)[name]}
        onChange={handleChange}
        className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors[name] ? 'border-red-400' : 'border-gray-300'}`}
      />
      {errors[name] && <p className="text-xs text-red-500 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">
            {initial ? 'Editar evento' : 'Nuevo evento'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Título" name="title" required />

          {/* Club select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Club <span className="text-red-500">*</span>
            </label>
            <select
              name="club"
              value={form.club}
              onChange={handleChange}
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.club ? 'border-red-400' : 'border-gray-300'}`}
            >
              <option value="">Selecciona un club</option>
              {CLUBS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.club && <p className="text-xs text-red-500 mt-1">{errors.club}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Inicio" name="startDate" type="datetime-local" required />
            <Field label="Fin" name="endDate" type="datetime-local" required />
          </div>

          <Field label="Ubicación" name="location" />
          <Field label="Categoría" name="category" />

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Guardando...' : initial ? 'Guardar cambios' : 'Crear evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
