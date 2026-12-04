import { useState } from 'react';
import type { SEAEvent } from '../../../types/event';
import { getClubById, getClubPastel } from '../../../config/clubs';
import { X, MapPin, Tag, Clock, FileText, Pencil, Trash2, Vote, CheckCircle2, Timer, CalendarPlus, CalendarMinus } from 'lucide-react';
import { eventsService } from '../../../services/eventsService';

interface EventDetailsProps {
  event: SEAEvent;
  onClose: () => void;
  onEdit?: (event: SEAEvent) => void;
  onDelete?: (event: SEAEvent) => void;
  onVoted?: (updated: SEAEvent) => void;
  isRegistered?: boolean;
  onRegister?: () => void;
  onUnregister?: () => void;
}

const fmtFull = (iso: string) =>
  new Date(iso).toLocaleString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long',
    hour: '2-digit', minute: '2-digit',
  });

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', {
    weekday: 'short', day: 'numeric', month: 'short',
  });

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

export function EventDetails({ event, onClose, onEdit, onDelete, onVoted, isRegistered, onRegister, onUnregister }: EventDetailsProps) {
  const club = getClubById(event.club);
  const pastel = getClubPastel(event.club);
  const [localEvent, setLocalEvent] = useState<SEAEvent>(event);
  const [votedId, setVotedId] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);

  const poll = localEvent.poll;
  const pollOpen = poll && !poll.resolved && new Date(poll.deadline) > new Date();
  const pollExpired = poll && !poll.resolved && new Date(poll.deadline) <= new Date();
  const totalVotes = poll ? poll.options.reduce((s, o) => s + o.votes, 0) : 0;

  const handleVote = async (optionId: string) => {
    if (voting || votedId) return;
    setVoting(true);
    try {
      const updated = await eventsService.vote(localEvent.id, optionId);
      setLocalEvent(updated);
      setVotedId(optionId);
      onVoted?.(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setVoting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-2 w-full" style={{ backgroundColor: pastel.border }} />

        <div className="p-6 max-h-[90vh] overflow-y-auto">
          {/* Club badge + close */}
          <div className="flex items-start justify-between mb-4">
            {club && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: pastel.bg, color: pastel.text }}>
                {club.name}
              </span>
            )}
            <button onClick={onClose} className="text-gray-300 hover:text-gray-500 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-5">{localEvent.title}</h2>

          <div className="space-y-3">
            {/* Date — only show fixed date if no open poll */}
            {!pollOpen && !pollExpired && (
              <div className="flex gap-3 items-start">
                <div className="p-1.5 rounded-lg bg-violet-50">
                  <Clock className="w-4 h-4 text-violet-500" />
                </div>
                <div className="text-sm text-gray-600">
                  <p>{fmtFull(localEvent.startDate)}</p>
                  <p className="text-gray-400 text-xs mt-0.5">hasta {fmtFull(localEvent.endDate)}</p>
                </div>
              </div>
            )}

            {/* Poll — open */}
            {pollOpen && poll && (
              <div className="rounded-xl border border-violet-100 bg-violet-50 overflow-hidden">
                <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-violet-100">
                  <Vote className="w-4 h-4 text-violet-600" />
                  <span className="text-sm font-semibold text-violet-700">Encuesta de fecha</span>
                  <span className="ml-auto flex items-center gap-1 text-xs text-violet-500">
                    <Timer className="w-3.5 h-3.5" />
                    hasta {fmtDate(poll.deadline)}
                  </span>
                </div>

                <div className="p-3 space-y-2">
                  {poll.options.map((opt) => {
                    const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                    const isVoted = votedId === opt.id;
                    const hasVoted = !!votedId;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={hasVoted || voting}
                        onClick={() => handleVote(opt.id)}
                        className={`w-full text-left rounded-lg border transition-all overflow-hidden ${
                          isVoted
                            ? 'border-violet-400 bg-white'
                            : hasVoted
                              ? 'border-gray-200 bg-white opacity-70'
                              : 'border-gray-200 bg-white hover:border-violet-300 hover:shadow-sm cursor-pointer'
                        }`}
                      >
                        <div className="relative px-3 py-2.5">
                          {/* Progress bar behind */}
                          {hasVoted && (
                            <div
                              className="absolute inset-y-0 left-0 rounded-lg transition-all"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: isVoted ? '#ede9fe' : '#f3f4f6',
                              }}
                            />
                          )}
                          <div className="relative flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-800">
                                {fmtDate(opt.startDate)}
                              </p>
                              <p className="text-xs text-gray-400 mt-0.5">
                                {fmtTime(opt.startDate)} – {fmtTime(opt.endDate)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {hasVoted && (
                                <span className="text-xs font-semibold text-gray-500">{pct}%</span>
                              )}
                              {isVoted && <CheckCircle2 className="w-4 h-4 text-violet-500" />}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  <p className="text-center text-xs text-violet-400 pt-1">
                    {totalVotes} {totalVotes === 1 ? 'voto' : 'votos'} · {votedId ? 'ya has votado' : 'toca para votar'}
                  </p>
                </div>
              </div>
            )}

            {/* Poll — resolved */}
            {poll?.resolved && poll.winnerOptionId && (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3.5">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-semibold text-emerald-700">Fecha confirmada por votación</span>
                </div>
                <div className="flex gap-3 items-start">
                  <div className="p-1.5 rounded-lg bg-white">
                    <Clock className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-sm text-emerald-800">
                    <p>{fmtFull(localEvent.startDate)}</p>
                    <p className="text-emerald-600 text-xs mt-0.5">hasta {fmtFull(localEvent.endDate)}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Poll — expired but not yet resolved (waiting for cron) */}
            {pollExpired && (
              <div className="rounded-xl border border-orange-100 bg-orange-50 p-3 text-xs text-orange-700 flex items-center gap-2">
                <Timer className="w-3.5 h-3.5 shrink-0" />
                Encuesta cerrada. La fecha se fijará en breve.
              </div>
            )}

            {/* Location */}
            {localEvent.location && (
              <div className="flex gap-3 items-center">
                <div className="p-1.5 rounded-lg bg-pink-50">
                  <MapPin className="w-4 h-4 text-pink-500" />
                </div>
                <span className="text-sm text-gray-600">{localEvent.location}</span>
              </div>
            )}

            {/* Category */}
            {localEvent.category && (
              <div className="flex gap-3 items-center">
                <div className="p-1.5 rounded-lg bg-orange-50">
                  <Tag className="w-4 h-4 text-orange-500" />
                </div>
                <span className="text-sm text-gray-600">{localEvent.category}</span>
              </div>
            )}

            {/* Description */}
            {localEvent.description && (
              <div className="flex gap-3 items-start">
                <div className="p-1.5 rounded-lg bg-gray-50">
                  <FileText className="w-4 h-4 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{localEvent.description}</p>
              </div>
            )}
          </div>

          {/* Footer actions */}
          <div className="flex flex-col gap-2 mt-6 pt-5 border-t border-gray-100">
            {/* Register / unregister */}
            {(onRegister || onUnregister) && (
              <button
                onClick={isRegistered ? onUnregister : onRegister}
                className={`w-full flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors ${
                  isRegistered
                    ? 'bg-red-50 text-red-500 hover:bg-red-100'
                    : 'text-white hover:opacity-90'
                }`}
                style={!isRegistered ? { background: 'linear-gradient(135deg, #7c3aed, #a855f7)' } : {}}
              >
                {isRegistered
                  ? <><CalendarMinus className="w-4 h-4" /> Cancelar inscripción</>
                  : <><CalendarPlus className="w-4 h-4" /> Inscribirme</>
                }
              </button>
            )}

            {/* Edit / delete — admin only */}
            {(onEdit || onDelete) && (
              <div className="flex gap-2">
                {onEdit && (
                  <button
                    onClick={() => onEdit(localEvent)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-violet-600 bg-violet-50 rounded-xl hover:bg-violet-100 transition-colors"
                  >
                    <Pencil className="w-4 h-4" /> Editar
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => onDelete(localEvent)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-red-500 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> Eliminar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
