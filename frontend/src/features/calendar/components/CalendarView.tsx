import { useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import type { CalendarRef } from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import type { SEAEvent } from '../../../types/event';
import { getClubPastel } from '../../../config/clubs';
import { CalendarToolbar } from './CalendarToolbar';
import type { CalendarViewType } from './CalendarToolbar';
import { ClubFilter } from './ClubFilter';
import { WeekView } from './WeekView';

interface CalendarViewProps {
  events: SEAEvent[];
  loading: boolean;
  onEventClick: (event: SEAEvent) => void;
  onCreateEvent: () => void;
}

function getMonday(d: Date): Date {
  const date = new Date(d);
  const day  = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FC = FullCalendar as any;

export function CalendarView({ events, loading, onEventClick, onCreateEvent }: CalendarViewProps) {
  const calendarRef = useRef<CalendarRef>(null);
  const [title, setTitle]                 = useState('');
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
  const [currentView, setCurrentView]     = useState<CalendarViewType>('dayGridMonth');
  const [weekStart, setWeekStart]         = useState<Date>(() => getMonday(new Date()));

  const filteredEvents = selectedClubs.length === 0
    ? events
    : events.filter((e) => selectedClubs.includes(e.club));

  // Month FullCalendar events
  const fcEvents = filteredEvents.map((e) => {
    const pastel = getClubPastel(e.club);
    return {
      id: e.id,
      title: e.title,
      start: e.startDate,
      end: e.endDate,
      backgroundColor: pastel.bg,
      borderColor: pastel.border,
      textColor: pastel.text,
      extendedProps: { seaEvent: e },
    };
  });

  const updateTitle = () => {
    const api = calendarRef.current?.getApi();
    if (api) setTitle(api.view.title);
  };

  const handleViewChange = (view: CalendarViewType) => {
    setCurrentView(view);
    if (view === 'dayGridMonth') {
      setTimeout(updateTitle, 50);
    }
  };

  // Week navigation
  const prevWeek = () => setWeekStart((d) => { const n = new Date(d); n.setDate(d.getDate() - 7); return n; });
  const nextWeek = () => setWeekStart((d) => { const n = new Date(d); n.setDate(d.getDate() + 7); return n; });
  const goToday  = () => {
    if (currentView === 'timeGridWeek') {
      setWeekStart(getMonday(new Date()));
    } else {
      calendarRef.current?.getApi().today();
      updateTitle();
    }
  };

  const displayTitle = currentView === 'timeGridWeek' ? fmtWeekTitle(weekStart) : title;

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-sm border border-white/80 p-6 flex-1">
      <CalendarToolbar
        title={displayTitle}
        view={currentView}
        onPrev={() => { if (currentView === 'timeGridWeek') prevWeek(); else { calendarRef.current?.getApi().prev(); updateTitle(); } }}
        onNext={() => { if (currentView === 'timeGridWeek') nextWeek(); else { calendarRef.current?.getApi().next(); updateTitle(); } }}
        onToday={goToday}
        onViewChange={handleViewChange}
        onCreateEvent={onCreateEvent}
      />

      <ClubFilter selected={selectedClubs} onChange={setSelectedClubs} />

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
        <div className="sea-cal-wrap">
          <FC
            ref={calendarRef}
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            locale="es"
            headerToolbar={false}
            events={fcEvents}
            eventClick={(info: { event: { extendedProps: { seaEvent: SEAEvent } } }) => {
              onEventClick(info.event.extendedProps.seaEvent);
            }}
            viewDidMount={updateTitle}
            datesSet={updateTitle}
            height="auto"
          />
        </div>
      )}
    </div>
  );
}
