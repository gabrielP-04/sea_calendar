// Modelo de encuestas. Sin autenticación en el MVP, la identidad del votante
// es un identificador anónimo (X-Voter-Id) y la autorización del creador se
// hace con un token secreto devuelto únicamente al crear la encuesta.

export interface PollOption {
  id: string;
  text: string;
}

export interface Poll {
  id: string;
  title: string;
  description?: string;
  // Enlace opcional con el calendario: la encuesta puede asociarse a un evento.
  eventId?: string;
  createdBy: string;          // voterId del creador
  createdAt: string;
  closesAt?: string;           // ISO opcional; la encuesta cierra sola al pasar
  allowMultiple: boolean;      // selección múltiple
  status: 'open' | 'closed';
  options: PollOption[];       // mínimo 2
}

// Payload de creación: { title, description?, eventId?, allowMultiple, options[], closesAt? }
// eventId es OPCIONAL: si viene, la encuesta queda asociada a ese evento del
// calendario; si no, es una encuesta independiente.
export interface PollInput {
  title: string;
  description?: string;
  eventId?: string;
  allowMultiple: boolean;
  options: string[];
  closesAt?: string;
}

// Opción con resultados, en detalle y listado.
export interface PollOptionResult {
  id: string;
  text: string;
  votes: number;
}

export interface PollResults {
  id: string;
  title: string;
  description?: string;
  eventId?: string;
  createdBy: string;
  createdAt: string;
  closesAt?: string;
  allowMultiple: boolean;
  status: 'open' | 'closed';
  options: PollOptionResult[];
  totalVotes: number;
  // Solo si se consulta con voterId: si ya votó y qué eligió.
  myVote?: {
    voterId: string;
    optionIds: string[];
  };
}

// Payload de voto: un optionId, o varios si la encuesta es de selección múltiple.
export interface VoteInput {
  optionIds: string[];
  voterId: string;
}
