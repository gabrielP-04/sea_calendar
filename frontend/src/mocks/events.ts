import type { SEAEvent } from '../types/event';

// Mocks que respetan el contrato de la sección 6 (clubIds, startAt/endAt).
// Se usan solo cuando no hay VITE_API_URL configurada.
const now = () => new Date().toISOString();
const dateInCurrentMonth = (day: number, hour: number) => {
  const d = new Date();
  d.setDate(day);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

export const MOCK_EVENTS: SEAEvent[] = [
  {
    id: '1',
    title: 'Pitch Night UCM',
    description: 'Presentaciones de startups de estudiantes de la UCM.',
    clubIds: ['ucm'],
    startAt: dateInCurrentMonth(5, 18),
    endAt: dateInCurrentMonth(5, 20),
    location: 'Facultad de CC. Económicas, Madrid',
    category: 'Pitch',
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: '2',
    title: 'Workshop de Producto UPM',
    description: 'Taller práctico de product management.',
    clubIds: ['upm'],
    startAt: dateInCurrentMonth(10, 17),
    endAt: dateInCurrentMonth(10, 19),
    location: 'ETSI Industriales, Madrid',
    category: 'Workshop',
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: '3',
    title: 'Demo Day UC3M',
    description: 'Presentación de proyectos del semestre.',
    clubIds: ['uc3m'],
    startAt: dateInCurrentMonth(15, 10),
    endAt: dateInCurrentMonth(15, 14),
    location: 'Campus Leganés',
    category: 'Demo Day',
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: '4',
    title: 'SEA Summit',
    description: 'Encuentro anual de todos los clubs de la SEA.',
    clubIds: ['ucm', 'upm', 'uc3m', 'sea'],
    startAt: dateInCurrentMonth(20, 9),
    endAt: dateInCurrentMonth(20, 18),
    location: 'IE University, Madrid',
    category: 'Summit',
    capacity: 300,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: '5',
    title: 'Networking UCM',
    description: 'Evento de networking para emprendedores.',
    clubIds: ['ucm'],
    startAt: dateInCurrentMonth(25, 19),
    endAt: dateInCurrentMonth(25, 21),
    location: 'Campus Moncloa',
    category: 'Networking',
    createdAt: now(),
    updatedAt: now(),
  },
];

// Helper para que los mocks ya sean SEAEvent válidos.
export const mockToEvent = (e: SEAEvent): SEAEvent => ({ ...e });
