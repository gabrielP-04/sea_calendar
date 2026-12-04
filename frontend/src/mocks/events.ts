import type { SEAEvent } from '../types/event';

const y = new Date().getFullYear();
const m = new Date().getMonth();

export const MOCK_EVENTS: SEAEvent[] = [
  {
    id: '1',
    title: 'Pitch Night UCM',
    description: 'Presentaciones de startups de estudiantes de la UCM.',
    club: 'ucm',
    startDate: new Date(y, m, 5, 18, 0).toISOString(),
    endDate:   new Date(y, m, 5, 20, 0).toISOString(),
    location: 'Facultad de CC. Económicas, Madrid',
    category: 'Pitch',
  },
  {
    id: '2',
    title: 'Workshop de Producto UPM',
    description: 'Taller práctico de product management.',
    club: 'upm',
    startDate: new Date(y, m, 10, 17, 0).toISOString(),
    endDate:   new Date(y, m, 10, 19, 30).toISOString(),
    location: 'ETSI Industriales, Madrid',
    category: 'Workshop',
  },
  {
    id: '3',
    title: 'Demo Day UC3M',
    description: 'Presentación de proyectos del semestre.',
    club: 'uc3m',
    startDate: new Date(y, m, 15, 10, 0).toISOString(),
    endDate:   new Date(y, m, 15, 14, 0).toISOString(),
    location: 'Campus Leganés',
    category: 'Demo Day',
  },
  {
    id: '4',
    title: 'SEA Summit',
    description: 'Encuentro anual de todos los clubs de la SEA.',
    club: 'sea',
    startDate: new Date(y, m, 20, 9, 0).toISOString(),
    endDate:   new Date(y, m, 20, 18, 0).toISOString(),
    location: 'IE University, Madrid',
    category: 'Summit',
  },
  {
    id: '5',
    title: 'Networking UCM',
    description: 'Evento de networking para emprendedores.',
    club: 'ucm',
    startDate: new Date(y, m, 25, 19, 0).toISOString(),
    endDate:   new Date(y, m, 25, 21, 0).toISOString(),
    location: 'Campus Moncloa',
    category: 'Networking',
  },
  {
    id: '6',
    title: 'Hackathon UPM — pendiente de fecha',
    description: '24h de desarrollo de proyectos de impacto social.',
    club: 'upm',
    // startDate/endDate se rellenan cuando la encuesta se resuelve; hasta entonces usan la opción con más votos provisionalmente
    startDate: new Date(y, m + 1, 3, 9, 0).toISOString(),
    endDate:   new Date(y, m + 1, 4, 9, 0).toISOString(),
    location: 'Campus Ciudad Universitaria',
    category: 'Hackathon',
    poll: {
      deadline: new Date(y, m, 28, 23, 59).toISOString(),
      resolved: false,
      options: [
        {
          id: 'opt-a',
          startDate: new Date(y, m + 1, 3, 9, 0).toISOString(),
          endDate:   new Date(y, m + 1, 4, 9, 0).toISOString(),
          votes: 14,
        },
        {
          id: 'opt-b',
          startDate: new Date(y, m + 1, 10, 9, 0).toISOString(),
          endDate:   new Date(y, m + 1, 11, 9, 0).toISOString(),
          votes: 9,
        },
        {
          id: 'opt-c',
          startDate: new Date(y, m + 1, 17, 9, 0).toISOString(),
          endDate:   new Date(y, m + 1, 18, 9, 0).toISOString(),
          votes: 6,
        },
      ],
    },
  },
];
