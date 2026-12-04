import { useState, useEffect } from 'react';
import type { SEAEvent, DateOption } from '../../../types/event';
import { CLUBS } from '../../../config/clubs';
import { X, Plus, Trash2, CalendarDays, Bell } from 'lucide-react';

interface EventFormProps {
  initial?: SEAEvent | null;
  onSubmit: (data: Omit<SEAEvent, 'id'>) => Promise<void>;
  onClose: () => void;
}

const toInputValue = (iso: string) => iso ? iso.slice(0, 16) : '';
const toISO = (local: string) => local ? new Date(local).toISOString() : '';

const emptyOption = (): DateOption => ({
  id: crypto.randomUUID(),
  startDate: '',
  endDate: '',
  votes: 0,
});

type Mode = 'single' | 'poll';

export function EventForm({ initial, onSubmit, onClose }: EventFormProps) {
  const [mode, setMode] = useState<Mode>('single');

  // Single-date fields
  const [form, setForm] = useState({
    title: '', club: '', startDate: '', endDate: '',
    description: '', location: '', category: '',
  });

  // Poll fields
  const [options, setOptions] = useState<DateOption[]>([emptyOption(), emptyOption()]);
  const [deadline, setDeadline] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initial) return;
    setForm({
      title: initial.title, club: initial.club,
      startDate: toInputValue(initial.startDate),
      endDate: toInputValue(initial.endDate),
      description: initial.description ?? '',
      location: initial.location ?? '',
      category: initial.category ?? '',
    });
    if (initial.poll) {
      setMode('poll');
      setOptions(initial.poll.options.map((o) => ({
        ...o,
        startDate: toInputValue(o.startDate),
        endDate: toInputValue(o.endDate),
      })));
      setDeadline(toInputValue(initial.poll.deadline));
    }
  }, [initial]);

  /* ── Validation ── */
  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'El título es obligatorio.';
    if (!form.club) e.club = 'Selecciona un club.';

    if (mode === 'single') {
      if (!form.startDate) e.startDate = 'Obligatorio.';
      if (!form.endDate) e.endDate = 'Obligatorio.';
      if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate))
        e.endDate = 'Debe ser posterior al inicio.';
    } else {
      if (!deadline) e.deadline = 'Indica la fecha límite de votación.';
      options.forEach((opt, i) => {
        if (!opt.startDate) e[`opt_start_${i}`] = 'Obligatorio.';
        if (!opt.endDate)   e[`opt_end_${i}`]   = 'Obligatorio.';
        if (opt.startDate && opt.endDate && new Date(opt.endDate) <= new Date(opt.startDate))
          e[`opt_end_${i}`] = 'Debe ser posterior al inicio.';
      });
    }
    return e;
  };

  /* ── Handlers ── */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const updateOption = (index: number, field: 'startDate' | 'endDate', value: string) => {
    setOptions((prev) => prev.map((o, i) => i === index ? { ...o, [field]: value } : o));
    setErrors((er) => ({ ...er, [`opt_start_${index}`]: '', [`opt_end_${index}`]: '' }));
  };

  const addOption = () => setOptions((prev) => [...prev, emptyOption()]);

  const removeOption = (index: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);

    try {
      const base = {
        title: form.title.trim(),
        club: form.club,
        description: form.description.trim() || undefined,
        location: form.location.trim() || undefined,
        category: form.category.trim() || undefined,
      };

      if (mode === 'single') {
        await onSubmit({
          ...base,
          startDate: toISO(form.startDate),
          endDate: toISO(form.endDate),
        });
      } else {
        // Pick the option with most votes (all 0 on creation) as the provisional date
        const resolvedOptions = options.map((o) => ({
          ...o,
          startDate: toISO(o.startDate),
          endDate: toISO(o.endDate),
        }));
        const first = resolvedOptions[0];
        await onSubmit({
          ...base,
          startDate: first.startDate,
          endDate: first.endDate,
          poll: {
            options: resolvedOptions,
            deadline: toISO(deadline),
            resolved: false,
          },
        });
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Styles ── */
  const inputClass = (name: string) =>
    `w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-colors ${
      errors[name] ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white'
    }`;

  const optionInputClass = (name: string) =>
    `w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-colors ${
      errors[name] ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white'
    }`;

  return (
    <div
      className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gradient bar */}
        <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #7c3aed, #a855f7, #ec4899)' }} />

        <div className="p-6 max-h-[90vh] overflow-y-auto">
          {/* Header */}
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
                placeholder="Nombre del evento" className={inputClass('title')} />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
            </div>

            {/* Club */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Club <span className="text-red-400">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {CLUBS.map((c) => {
                  const active = form.club === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => { setForm((f) => ({ ...f, club: c.id })); setErrors((er) => ({ ...er, club: '' })); }}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold border-2 transition-all"
                      style={{
                        borderColor:     active ? c.color : '#e5e7eb',
                        backgroundColor: active ? c.color + '18' : 'transparent',
                        color:           active ? c.color : '#6b7280',
                      }}
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                      {c.name}
                    </button>
                  );
                })}
              </div>
              {errors.club && <p className="text-xs text-red-500 mt-1">{errors.club}</p>}
            </div>

            {/* Mode toggle */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Fecha del evento
              </label>
              <div className="flex rounded-xl overflow-hidden border border-gray-200 bg-gray-50 p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setMode('single')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    mode === 'single'
                      ? 'bg-white shadow-sm text-violet-700 border border-violet-100'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <CalendarDays className="w-4 h-4" />
                  Fecha fija
                </button>
                <button
                  type="button"
                  onClick={() => setMode('poll')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    mode === 'poll'
                      ? 'bg-white shadow-sm text-violet-700 border border-violet-100'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  Encuesta de fecha
                </button>
              </div>
            </div>

            {/* ── Single date ── */}
            {mode === 'single' && (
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
            )}

            {/* ── Poll: date options ── */}
            {mode === 'poll' && (
              <div className="space-y-3">
                {/* Deadline */}
                <div className="bg-violet-50 border border-violet-100 rounded-xl p-3.5">
                  <label className="block text-xs font-semibold text-violet-700 uppercase tracking-wide mb-1.5">
                    Fecha límite para votar <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => { setDeadline(e.target.value); setErrors((er) => ({ ...er, deadline: '' })); }}
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-colors ${
                      errors.deadline ? 'border-red-300 bg-red-50' : 'border-violet-200 bg-white focus:bg-white'
                    }`}
                  />
                  {errors.deadline && <p className="text-xs text-red-500 mt-1">{errors.deadline}</p>}
                  <p className="text-xs text-violet-500 mt-1.5">
                    Cuando expire, el evento se fijará automáticamente en la fecha con más votos.
                  </p>
                </div>

                {/* Options list */}
                <div className="space-y-2">
                  {options.map((opt, i) => (
                    <div
                      key={opt.id}
                      className="border border-gray-200 rounded-xl p-3 bg-gray-50 group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          Opción {i + 1}
                        </span>
                        {options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(i)}
                            className="text-gray-300 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Inicio</label>
                          <input
                            type="datetime-local"
                            value={opt.startDate}
                            onChange={(e) => updateOption(i, 'startDate', e.target.value)}
                            className={optionInputClass(`opt_start_${i}`)}
                          />
                          {errors[`opt_start_${i}`] && (
                            <p className="text-xs text-red-500 mt-0.5">{errors[`opt_start_${i}`]}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Fin</label>
                          <input
                            type="datetime-local"
                            value={opt.endDate}
                            onChange={(e) => updateOption(i, 'endDate', e.target.value)}
                            className={optionInputClass(`opt_end_${i}`)}
                          />
                          {errors[`opt_end_${i}`] && (
                            <p className="text-xs text-red-500 mt-0.5">{errors[`opt_end_${i}`]}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addOption}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-violet-300 hover:text-violet-500 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Añadir otra fecha
                </button>
              </div>
            )}

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Ubicación</label>
              <input name="location" value={form.location} onChange={handleChange}
                placeholder="Ej: Campus Moncloa, Madrid" className={inputClass('location')} />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Categoría</label>
              <input name="category" value={form.category} onChange={handleChange}
                placeholder="Ej: Pitch, Workshop, Networking" className={inputClass('category')} />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Descripción</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={3} placeholder="Descripción opcional del evento"
                className={`${inputClass('description')} resize-none`} />
            </div>

            {/* Push notice */}
            {mode === 'poll' && (
              <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-100 rounded-xl px-3.5 py-3">
                <Bell className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700 leading-relaxed">
                  Se enviará una notificación push a todos los suscritos para que voten su fecha preferida.
                </p>
              </div>
            )}

            {/* Actions */}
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
