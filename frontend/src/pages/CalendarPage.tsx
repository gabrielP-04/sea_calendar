import { useState } from 'react';
import type { SEAEvent } from '../types/event';
import { useEvents } from '../features/calendar/hooks/useEvents';
import { CalendarView } from '../features/calendar/components/CalendarView';
import { EventDetails } from '../features/events/components/EventDetails';
import { EventForm } from '../features/events/components/EventForm';
import { DeleteEventDialog } from '../features/events/components/DeleteEventDialog';
import { Sidebar } from '../components/layout/Sidebar';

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
    <div className="flex min-h-screen p-4 gap-4">
      <Sidebar />

      <main className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Page header */}
        <div className="flex items-center justify-between pt-2 px-1">
          <h1 className="text-2xl font-bold text-gray-800">Eventos</h1>
        </div>

        {error && (
          <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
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

      {modal?.type === 'details' && (
        <EventDetails
          event={modal.event}
          onClose={close}
          onEdit={(e) => setModal({ type: 'edit', event: e })}
          onDelete={(e) => setModal({ type: 'delete', event: e })}
          onVoted={(updated) => setModal({ type: 'details', event: updated })}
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
