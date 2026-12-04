import { useState } from 'react';
import type { SEAEvent } from '../types/event';
import { useEvents } from '../features/calendar/hooks/useEvents';
import { CalendarView } from '../features/calendar/components/CalendarView';
import { EventDetails } from '../features/events/components/EventDetails';
import { EventForm } from '../features/events/components/EventForm';
import { DeleteEventDialog } from '../features/events/components/DeleteEventDialog';
import { useUser } from '../context/UserContext';

type Modal =
  | { type: 'details'; event: SEAEvent }
  | { type: 'create' }
  | { type: 'edit'; event: SEAEvent }
  | { type: 'delete'; event: SEAEvent }
  | null;

export function CalendarPage() {
  const { events, loading, error, createEvent, updateEvent, deleteEvent } = useEvents();
  const { user, registerToEvent, unregisterFromEvent } = useUser();
  const [modal, setModal] = useState<Modal>(null);

  const close = () => setModal(null);
  const canCreate = user.role === 'admin';

  return (
    <div className="flex-1 flex flex-col gap-4 min-w-0">
      <div className="flex items-center justify-between pt-2 px-1">
        <h1 className="text-2xl font-bold text-gray-800">Calendario</h1>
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
        onCreateEvent={canCreate ? () => setModal({ type: 'create' }) : undefined}
      />

      {modal?.type === 'details' && (
        <EventDetails
          event={modal.event}
          onClose={close}
          onEdit={canCreate ? (e) => setModal({ type: 'edit', event: e }) : undefined}
          onDelete={canCreate ? (e) => setModal({ type: 'delete', event: e }) : undefined}
          onVoted={(updated) => setModal({ type: 'details', event: updated })}
          isRegistered={user.registeredEvents.includes(modal.event.id)}
          onRegister={() => registerToEvent(modal.event.id)}
          onUnregister={() => unregisterFromEvent(modal.event.id)}
        />
      )}

      {modal?.type === 'create' && canCreate && (
        <EventForm
          onSubmit={async (data) => { await createEvent(data); }}
          onClose={close}
        />
      )}

      {modal?.type === 'edit' && canCreate && (
        <EventForm
          initial={modal.event}
          onSubmit={async (data) => { await updateEvent(modal.event.id, data); }}
          onClose={close}
        />
      )}

      {modal?.type === 'delete' && canCreate && (
        <DeleteEventDialog
          event={modal.event}
          onConfirm={async () => { await deleteEvent(modal.event.id); close(); }}
          onCancel={close}
        />
      )}
    </div>
  );
}
