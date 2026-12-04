export interface DateOption {
  id: string;
  startDate: string; // ISO 8601
  endDate: string;   // ISO 8601
  votes: number;
}

export interface Poll {
  options: DateOption[];
  deadline: string;    // ISO 8601 — fecha límite para votar
  resolved: boolean;   // true cuando ya se eligió la fecha ganadora
  winnerOptionId?: string;
}

export interface SEAEvent {
  id: string;
  title: string;
  description?: string;
  club: string;
  startDate: string; // ISO 8601
  endDate: string;   // ISO 8601
  location?: string;
  category?: string;
  poll?: Poll;       // presente si el evento fue creado con encuesta de fechas
}

export interface Club {
  id: string;
  name: string;
  color: string;
}
