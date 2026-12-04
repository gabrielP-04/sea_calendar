import { useState } from 'react';
import type { SEAEvent } from '../types/event';
import { useEvents } from '../features/calendar/hooks/useEvents';
import { CalendarView } from '../features/calendar/components/CalendarView';
import { EventDetails } from '../features/events/components/EventDetails';
import { EventForm } from '../features/events/components/EventForm';
import { DeleteEventDialog } from '../features/events/components/DeleteEventDialog';

type Modal =
  | { type: 'details'; event: SEAEvent }
  | { type: 'create' }
  | { type: 'edit'; event: SEAEvent }
  | { type: 'delete'; event: SEAEvent }
  | null;

export function CalendarPage() {
  const { events, loading, error, createEvent, updateEvent, deleteEvent } = useEvents();
  const [modal, setModal] = useState<Modal>(null);

  const close = () => setModal(null);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="bg-blue-600 text-white font-bold px-3 py-1.5 rounded-lg text-sm tracking-wide">
            SEA
          </div>
          <h1 className="text-lg font-semibold text-gray-800">Calendario Compartido</h1>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <CalendarView
          events={events}
          loading={loading}
          onEventClick={(event) => setModal({ type: 'details', event })}
          onCreateEvent={() => setModal({ type: 'create' })}
        />
      </main>

      {/* Modals */}
      {modal?.type === 'details' && (
        <EventDetails
          event={modal.event}
          onClose={close}
          onEdit={(e) => setModal({ type: 'edit', event: e })}
          onDelete={(e) => setModal({ type: 'delete', event: e })}
        />
      )}

      {modal?.type === 'create' && (
        <EventForm
          onSubmit={async (data) => { await createEvent(data); }}
          onClose={close}
        />
      )}

      {modal?.type === 'edit' && (
        <EventForm
          initial={modal.event}
          onSubmit={async (data) => { await updateEvent(modal.event.id, data); }}
          onClose={close}
        />
      )}

      {modal?.type === 'delete' && (
        <DeleteEventDialog
          event={modal.event}
          onConfirm={async () => { await deleteEvent(modal.event.id); close(); }}
          onCancel={close}
        />
      )}
    </div>
  );
}
