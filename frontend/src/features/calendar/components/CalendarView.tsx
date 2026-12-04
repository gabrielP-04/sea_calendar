import { useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import type { CalendarRef } from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import type { SEAEvent } from '../../../types/event';
import { getClubPastel } from '../../../config/clubs';
import { CalendarToolbar } from './CalendarToolbar';
import { ClubFilter } from './ClubFilter';

interface CalendarViewProps {
  events: SEAEvent[];
  loading: boolean;
  onEventClick: (event: SEAEvent) => void;
  onCreateEvent: () => void;
}

export function CalendarView({ events, loading, onEventClick, onCreateEvent }: CalendarViewProps) {
  const calendarRef = useRef<CalendarRef>(null);
  const [title, setTitle] = useState('');
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);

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

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-sm border border-white/80 p-6 flex-1">
      <CalendarToolbar
        title={title}
        onPrev={() => { calendarRef.current?.getApi().prev(); updateTitle(); }}
        onNext={() => { calendarRef.current?.getApi().next(); updateTitle(); }}
        onToday={() => { calendarRef.current?.getApi().today(); updateTitle(); }}
        onCreateEvent={onCreateEvent}
      />

      <ClubFilter selected={selectedClubs} onChange={setSelectedClubs} />

      {loading ? (
        <div className="flex justify-center items-center h-64 text-gray-400 text-sm">
          Cargando eventos...
        </div>
      ) : (
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale="es"
          headerToolbar={false}
          events={fcEvents}
          eventClick={(info) => {
            onEventClick(info.event.extendedProps.seaEvent as SEAEvent);
          }}
          viewDidMount={updateTitle}
          datesSet={updateTitle}
          height="auto"
        />
      )}
    </div>
  );
}
