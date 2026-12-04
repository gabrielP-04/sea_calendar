import { useState } from 'react';
import { UserProvider } from './context/UserContext';
import { CalendarPage } from './pages/CalendarPage';
import { MyEventsPage } from './pages/MyEventsPage';
import { ClubsPage } from './pages/ClubsPage';
import { Sidebar } from './components/layout/Sidebar';
import type { Page } from './components/layout/Sidebar';
import { EventDetails } from './features/events/components/EventDetails';
import type { SEAEvent } from './types/event';
import { useUser } from './context/UserContext';
import { useEvents } from './features/calendar/hooks/useEvents';

function AppShell() {
  const [page, setPage] = useState<Page>('calendar');
  const [detailEvent, setDetailEvent] = useState<SEAEvent | null>(null);
  const { user, registerToEvent, unregisterFromEvent } = useUser();
  const { updateEvent } = useEvents();

  return (
    <div className="flex min-h-screen p-4 gap-4">
      <Sidebar currentPage={page} onNavigate={setPage} />

      {page === 'calendar' && <CalendarPage />}
      {page === 'my-events' && (
        <MyEventsPage onEventClick={(e) => setDetailEvent(e)} />
      )}
      {page === 'clubs' && <ClubsPage />}

      {detailEvent && (
        <EventDetails
          event={detailEvent}
          onClose={() => setDetailEvent(null)}
          onVoted={(updated) => {
            setDetailEvent(updated);
            updateEvent(updated.id, updated);
          }}
          isRegistered={user.registeredEvents.includes(detailEvent.id)}
          onRegister={() => registerToEvent(detailEvent.id)}
          onUnregister={() => unregisterFromEvent(detailEvent.id)}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <div
      className="min-h-screen w-full"
      style={{ background: 'linear-gradient(135deg, #f3e8ff 0%, #ede9fe 40%, #ddd6fe 100%)' }}
    >
      <UserProvider>
        <AppShell />
      </UserProvider>
    </div>
  );
}

export default App;
