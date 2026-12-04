import { useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import type { CalendarRef } from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import type { SEAEvent } from '../../../types/event';
import { getClubColor } from '../../../config/clubs';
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

  const fcEvents = filteredEvents.map((e) => ({
    id: e.id,
    title: e.title,
    start: e.startDate,
    end: e.endDate,
    backgroundColor: getClubColor(e.club),
    borderColor: getClubColor(e.club),
    extendedProps: { seaEvent: e },
  }));

  const updateTitle = () => {
    const api = calendarRef.current?.getApi();
    if (api) setTitle(api.view.title);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <CalendarToolbar
        title={title}
        onPrev={() => { calendarRef.current?.getApi().prev(); updateTitle(); }}
        onNext={() => { calendarRef.current?.getApi().next(); updateTitle(); }}
        onToday={() => { calendarRef.current?.getApi().today(); updateTitle(); }}
        onCreateEvent={onCreateEvent}
      />

      <div className="mb-4">
        <ClubFilter selected={selectedClubs} onChange={setSelectedClubs} />
      </div>

      {loading && (
        <div className="flex justify-center items-center h-32 text-gray-400">
          Cargando eventos...
        </div>
      )}

      {!loading && (
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale="es"
          headerToolbar={false}
          events={fcEvents}
          eventClick={(info) => {
            const seaEvent = info.event.extendedProps.seaEvent as SEAEvent;
            onEventClick(seaEvent);
          }}
          viewDidMount={updateTitle}
          datesSet={updateTitle}
          height="auto"
        />
      )}
    </div>
  );
}
