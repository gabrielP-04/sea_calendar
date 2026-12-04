import { Calendar, Users, Info } from 'lucide-react';
import { CLUBS } from '../../config/clubs';

const navItems = [
  { icon: Calendar, label: 'Calendario' },
  { icon: Users,    label: 'Clubs' },
  { icon: Info,     label: 'Acerca de SEA' },
];

export function Sidebar() {
  return (
    <aside className="w-60 shrink-0 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm flex flex-col p-4 gap-6 h-full min-h-screen">
      {/* Logo */}
      <div className="flex items-center gap-3 px-2 pt-2">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow">
          <Calendar className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-gray-800 text-lg tracking-tight">SEA Calendar</span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {navItems.map(({ icon: Icon, label }, i) => (
          <button
            key={label}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
              i === 0
                ? 'bg-gradient-to-r from-violet-100 to-purple-100 text-violet-700'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </nav>

      {/* Clubs */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Clubs</p>
        <div className="flex flex-col gap-1">
          {CLUBS.map((club) => (
            <div key={club.id} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: club.color }}
              />
              <span className="text-sm text-gray-600 font-medium">{club.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto px-3 py-3 rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100">
        <p className="text-xs font-semibold text-violet-700">Spanish Entrepreneurship</p>
        <p className="text-xs text-violet-500 mt-0.5">Association · MVP</p>
      </div>
    </aside>
  );
}
