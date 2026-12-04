import { useUser } from '../context/UserContext';
import { CLUBS } from '../config/clubs';
import { getClubPastel } from '../config/clubs';
import { useEvents } from '../features/calendar/hooks/useEvents';
import { Check, Bell, BellOff } from 'lucide-react';

export function ClubsPage() {
  const { user, subscribeToClub, unsubscribeFromClub } = useUser();
  const { events } = useEvents();

  return (
    <div className="flex-1 flex flex-col gap-6 min-w-0">
      <div className="pt-2 px-1">
        <h1 className="text-2xl font-bold text-gray-800">Clubs</h1>
        <p className="text-sm text-gray-500 mt-1">
          Suscríbete para recibir notificaciones de sus eventos.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CLUBS.map((club) => {
          const pastel = getClubPastel(club.id);
          const subscribed = user.subscribedClubs.includes(club.id);
          const clubEvents = events.filter((e) => e.club === club.id);
          const upcoming = clubEvents.filter((e) => new Date(e.endDate) > new Date()).length;

          return (
            <div
              key={club.id}
              className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/80 shadow-sm p-5 flex flex-col gap-4"
            >
              {/* Header */}
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                  style={{ backgroundColor: pastel.bg, color: pastel.text }}
                >
                  {club.name.slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900">{club.name}</p>
                  <p className="text-xs text-gray-400">
                    {upcoming} evento{upcoming !== 1 ? 's' : ''} próximo{upcoming !== 1 ? 's' : ''}
                  </p>
                </div>
                {subscribed && (
                  <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                    <Check className="w-3 h-3" /> Suscrito
                  </span>
                )}
              </div>

              {/* Upcoming events preview */}
              {clubEvents.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  {clubEvents
                    .filter((e) => new Date(e.endDate) > new Date())
                    .slice(0, 2)
                    .map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs"
                        style={{ backgroundColor: pastel.bg }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: pastel.border }}
                        />
                        <span className="font-medium truncate" style={{ color: pastel.text }}>
                          {e.title}
                        </span>
                        <span className="ml-auto shrink-0" style={{ color: pastel.text }}>
                          {new Date(e.startDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    ))}
                </div>
              )}

              {/* Subscribe button */}
              <button
                onClick={() => subscribed ? unsubscribeFromClub(club.id) : subscribeToClub(club.id)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  subscribed
                    ? 'bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500'
                    : 'text-white hover:opacity-90'
                }`}
                style={!subscribed ? { background: `linear-gradient(135deg, ${club.color}cc, ${club.color})` } : {}}
              >
                {subscribed
                  ? <><BellOff className="w-4 h-4" /> Cancelar suscripción</>
                  : <><Bell className="w-4 h-4" /> Suscribirse</>
                }
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
