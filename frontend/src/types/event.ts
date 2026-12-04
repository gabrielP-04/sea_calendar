export interface SEAEvent {
  id: string;
  title: string;
  description?: string;
  club: string;
  startDate: string; // ISO 8601
  endDate: string;   // ISO 8601
  location?: string;
  category?: string;
}

export interface Club {
  id: string;
  name: string;
  color: string;
}
