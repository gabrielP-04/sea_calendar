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
    title: '', club: '', startDate: '', endDate: '',
    description: '', location: '', category: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title, club: initial.club,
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
    if (!form.startDate) e.startDate = 'Obligatorio.';
    if (!form.endDate) e.endDate = 'Obligatorio.';
    if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate))
      e.endDate = 'Debe ser posterior al inicio.';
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
        title: form.title.trim(), club: form.club,
        startDate: toISO(form.startDate), endDate: toISO(form.endDate),
        description: form.description.trim() || undefined,
        location: form.location.trim() || undefined,
        category: form.category.trim() || undefined,
      });
      onClose();
    } finally { setSubmitting(false); }
  };

  const inputClass = (name: string) =>
    `w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-colors ${
      errors[name] ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white'
    }`;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #7c3aed, #a855f7, #ec4899)' }} />

        <div className="p-6 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-900">
              {initial ? 'Editar evento' : 'Nuevo evento'}
            </h2>
            <button onClick={onClose} className="text-gray-300 hover:text-gray-500 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Título <span className="text-red-400">*</span>
              </label>
              <input name="title" value={form.title} onChange={handleChange}
                placeholder="Nombre del evento"
                className={inputClass('title')} />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
            </div>

            {/* Club */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Club <span className="text-red-400">*</span>
              </label>
              <select name="club" value={form.club} onChange={handleChange}
                className={inputClass('club')}>
                <option value="">Selecciona un club</option>
                {CLUBS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {errors.club && <p className="text-xs text-red-500 mt-1">{errors.club}</p>}
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Inicio <span className="text-red-400">*</span>
                </label>
                <input type="datetime-local" name="startDate" value={form.startDate}
                  onChange={handleChange} className={inputClass('startDate')} />
                {errors.startDate && <p className="text-xs text-red-500 mt-1">{errors.startDate}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Fin <span className="text-red-400">*</span>
                </label>
                <input type="datetime-local" name="endDate" value={form.endDate}
                  onChange={handleChange} className={inputClass('endDate')} />
                {errors.endDate && <p className="text-xs text-red-500 mt-1">{errors.endDate}</p>}
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Ubicación</label>
              <input name="location" value={form.location} onChange={handleChange}
                placeholder="Ej: Campus Moncloa, Madrid"
                className={inputClass('location')} />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Categoría</label>
              <input name="category" value={form.category} onChange={handleChange}
                placeholder="Ej: Pitch, Workshop, Networking"
                className={inputClass('category')} />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Descripción</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={3} placeholder="Descripción opcional del evento"
                className={`${inputClass('description')} resize-none`} />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                Cancelar
              </button>
              <button type="submit" disabled={submitting}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-xl disabled:opacity-50 transition-opacity"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}>
                {submitting ? 'Guardando...' : initial ? 'Guardar cambios' : 'Crear evento'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
