import { useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import type { CalendarRef } from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import type { SEAEvent } from '../../../types/event';
import { getClubPastel } from '../../../config/clubs';
import { CalendarToolbar } from './CalendarToolbar';
import type { CalendarViewType } from './CalendarToolbar';
import { ClubFilter } from './ClubFilter';

interface CalendarViewProps {
  events: SEAEvent[];
  loading: boolean;
  onEventClick: (event: SEAEvent) => void;
  onCreateEvent: () => void;
}

// Extra timegrid props that FullCalendar v7 types don't expose at the top level
// but are valid at runtime.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FC = FullCalendar as any;

export function CalendarView({ events, loading, onEventClick, onCreateEvent }: CalendarViewProps) {
  const calendarRef = useRef<CalendarRef>(null);
  const [title, setTitle]                     = useState('');
  const [selectedClubs, setSelectedClubs]     = useState<string[]>([]);
  const [currentView, setCurrentView]         = useState<CalendarViewType>('dayGridMonth');

  const filteredEvents = selectedClubs.length === 0
    ? events
    : events.filter((e) => selectedClubs.includes(e.club));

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
    calendarRef.current?.getApi().changeView(view);
    updateTitle();
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-sm border border-white/80 p-6 flex-1">
      <CalendarToolbar
        title={title}
        view={currentView}
        onPrev={() => { calendarRef.current?.getApi().prev(); updateTitle(); }}
        onNext={() => { calendarRef.current?.getApi().next(); updateTitle(); }}
        onToday={() => { calendarRef.current?.getApi().today(); updateTitle(); }}
        onViewChange={handleViewChange}
        onCreateEvent={onCreateEvent}
      />

      <ClubFilter selected={selectedClubs} onChange={setSelectedClubs} />

      {loading ? (
        <div className="flex justify-center items-center h-64 text-gray-400 text-sm">
          Cargando eventos...
        </div>
      ) : (
        <FC
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale="es"
          headerToolbar={false}
          events={fcEvents}
          eventClick={(info: { event: { extendedProps: { seaEvent: SEAEvent } } }) => {
            onEventClick(info.event.extendedProps.seaEvent);
          }}
          viewDidMount={updateTitle}
          datesSet={updateTitle}
          slotMinTime="07:00:00"
          slotMaxTime="23:00:00"
          slotDuration="00:30:00"
          slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          allDaySlot={false}
          nowIndicator={true}
          height="auto"
        />
      )}
    </div>
  );
}
