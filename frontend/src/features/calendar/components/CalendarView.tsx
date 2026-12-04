import { useState } from 'react';
import type { SEAEvent } from '../../../types/event';
import { CalendarToolbar } from './CalendarToolbar';
import type { CalendarViewType } from './CalendarToolbar';
import { ClubFilter } from './ClubFilter';
import { WeekView } from './WeekView';
import { MonthView } from './MonthView';
import { useUser } from '../../../context/UserContext';

interface CalendarViewProps {
  events: SEAEvent[];
  loading: boolean;
  onEventClick: (event: SEAEvent) => void;
  onCreateEvent?: () => void;
}

function getMonday(d: Date): Date {
  const date = new Date(d);
  const diff = date.getDay() === 0 ? -6 : 1 - date.getDay();
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function fmtWeekTitle(weekStart: Date): string {
  const end = new Date(weekStart);
  end.setDate(weekStart.getDate() + 6);
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  return `${weekStart.toLocaleDateString('es-ES', opts)} – ${end.toLocaleDateString('es-ES', { ...opts, year: 'numeric' })}`;
}

function fmtMonthTitle(month: Date): string {
  return month.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
}

export function CalendarView({ events, loading, onEventClick, onCreateEvent }: CalendarViewProps) {
  const { user } = useUser();
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
  const [subscribedOnly, setSubscribedOnly] = useState(false);
  const [currentView, setCurrentView]     = useState<CalendarViewType>('dayGridMonth');
  const [weekStart, setWeekStart]         = useState<Date>(() => getMonday(new Date()));
  const [month, setMonth]                 = useState<Date>(() => {
    const d = new Date(); d.setDate(1); d.setHours(0,0,0,0); return d;
  });

  const clubFilteredEvents = selectedClubs.length === 0
    ? events
    : events.filter((e) => selectedClubs.includes(e.club));
  const filteredEvents = subscribedOnly
    ? clubFilteredEvents.filter((e) => user.subscribedClubs.includes(e.club))
    : clubFilteredEvents;

  const prevMonth = () => setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const nextMonth = () => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));
  const prevWeek  = () => setWeekStart((d) => { const n = new Date(d); n.setDate(d.getDate() - 7); return n; });
  const nextWeek  = () => setWeekStart((d) => { const n = new Date(d); n.setDate(d.getDate() + 7); return n; });

  const goToday = () => {
    const today = new Date();
    if (currentView === 'timeGridWeek') setWeekStart(getMonday(today));
    else { const d = new Date(today); d.setDate(1); d.setHours(0,0,0,0); setMonth(d); }
  };

  const title = currentView === 'timeGridWeek'
    ? fmtWeekTitle(weekStart)
    : fmtMonthTitle(month);

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-sm border border-white/80 p-6 flex-1">
      <CalendarToolbar
        title={title}
        view={currentView}
        onPrev={() => currentView === 'timeGridWeek' ? prevWeek() : prevMonth()}
        onNext={() => currentView === 'timeGridWeek' ? nextWeek() : nextMonth()}
        onToday={goToday}
        onViewChange={setCurrentView}
        onCreateEvent={onCreateEvent}
      />

      <ClubFilter
        selected={selectedClubs}
        onChange={setSelectedClubs}
        subscribedOnly={subscribedOnly}
        onSubscribedOnlyChange={setSubscribedOnly}
        subscribedClubs={user.subscribedClubs}
      />

      {loading ? (
        <div className="flex justify-center items-center h-64 text-gray-400 text-sm">
          Cargando eventos...
        </div>
      ) : currentView === 'timeGridWeek' ? (
        <WeekView
          events={filteredEvents}
          weekStart={weekStart}
          onEventClick={onEventClick}
        />
      ) : (
        <MonthView
          events={filteredEvents}
          month={month}
          onEventClick={onEventClick}
        />
      )}
    </div>
  );
}
