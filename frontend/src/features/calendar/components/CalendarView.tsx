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
import { NowIndicator } from './NowIndicator';

interface CalendarViewProps {
  events: SEAEvent[];
  loading: boolean;
  onEventClick: (event: SEAEvent) => void;
  onCreateEvent: () => void;
}

// FullCalendar v7 types don't expose timegrid-specific props at the top level
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FC = FullCalendar as any;

const SLOT_MIN = 7;
const SLOT_MAX = 23;
const SLOT_HEIGHT_PX = 52; // must match CSS .fc-timegrid-slot height

export function CalendarView({ events, loading, onEventClick, onCreateEvent }: CalendarViewProps) {
  const calendarRef  = useRef<CalendarRef>(null);
  const gridWrapRef  = useRef<HTMLDivElement>(null);
  const [title, setTitle]                 = useState('');
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
  const [currentView, setCurrentView]     = useState<CalendarViewType>('dayGridMonth');

  // Un evento coorganizado aparece si alguno de sus clubs está seleccionado.
  const filteredEvents = selectedClubs.length === 0
    ? events
    : events.filter((e) => e.clubIds.some((id) => selectedClubs.includes(id)));

  const fcEvents = filteredEvents.map((e) => {
    const pastel = getClubPastel(e.clubIds[0]);
    return {
      id: e.id,
      title: e.title,
      start: e.startAt,
      end: e.endAt,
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

  const isWeek = currentView === 'timeGridWeek';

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
        /* wrapper so we can overlay the NowIndicator */
        <div ref={gridWrapRef} className="relative sea-cal-wrap">
          {isWeek && (
            <NowIndicator
              slotMinTime={SLOT_MIN}
              slotHeight={SLOT_HEIGHT_PX}
            />
          )}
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
            slotMinTime={`${String(SLOT_MIN).padStart(2, '0')}:00:00`}
            slotMaxTime={`${String(SLOT_MAX).padStart(2, '0')}:00:00`}
            slotDuration="00:30:00"
            slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
            eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
            allDaySlot={false}
            nowIndicator={true}
            height="auto"
          />
        </div>
      )}
    </div>
  );
}
