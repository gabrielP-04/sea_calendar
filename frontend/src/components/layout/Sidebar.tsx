import { Calendar, Users, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { CLUBS, getClubPastel } from '../../config/clubs';
import { useUser } from '../../context/UserContext';

export type Page = 'calendar' | 'my-events' | 'clubs';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const { user, allUsers, switchUser } = useUser();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems: { page: Page; icon: typeof Calendar; label: string }[] = [
    { page: 'calendar',  icon: Calendar, label: 'Calendario' },
    { page: 'my-events', icon: Calendar, label: 'Mis eventos' },
    { page: 'clubs',     icon: Users,    label: 'Clubs' },
  ];

  return (
    <aside className="w-60 shrink-0 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm flex flex-col p-4 gap-6 h-full min-h-screen">
      {/* Logo */}
      <div className="flex items-center gap-3 px-2 pt-2">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow">
          <Calendar className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-gray-800 text-lg tracking-tight">SEA Calendar</span>
      </div>

      {/* User switcher */}
      <div className="relative">
        <button
          onClick={() => setUserMenuOpen((o) => !o)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          {/* Avatar */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user.avatar}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-semibold text-gray-800 truncate">{user.name}</p>
            <p className="text-xs text-gray-400 capitalize">{user.role}</p>
          </div>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
        </button>

        {userMenuOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-10">
            {allUsers.map((u) => (
              <button
                key={u.id}
                onClick={() => { switchUser(u.id); setUserMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-gray-50 transition-colors ${
                  u.id === user.id ? 'bg-violet-50' : ''
                }`}
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {u.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{u.name}</p>
                  <p className="text-xs text-gray-400 capitalize">{u.role}</p>
                </div>
                {u.id === user.id && (
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {navItems.map(({ page, icon: Icon, label }) => {
          const active = currentPage === page;
          return (
            <button
              key={page}
              onClick={() => onNavigate(page)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                active
                  ? 'bg-gradient-to-r from-violet-100 to-purple-100 text-violet-700'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Clubs */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Clubs</p>
        <div className="flex flex-col gap-1">
          {CLUBS.map((club) => {
            const pastel = getClubPastel(club.id);
            const subscribed = user.subscribedClubs.includes(club.id);
            return (
              <div
                key={club.id}
                className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: subscribed ? club.color : '#d1d5db' }}
                />
                <span className={`text-sm font-medium ${subscribed ? 'text-gray-700' : 'text-gray-400'}`}>
                  {club.name}
                </span>
                {subscribed && (
                  <span
                    className="ml-auto text-xs font-semibold px-1.5 py-0.5 rounded-md"
                    style={{ backgroundColor: pastel.bg, color: pastel.text }}
                  >
                    ✓
                  </span>
                )}
              </div>
            );
          })}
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
