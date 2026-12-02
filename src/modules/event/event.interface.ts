export interface IEvent {
  id?: string;
  title: string;
  description: string;
  category: string;
  date: Date | string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
  organizer_id: string;
  created_at?: Date | string;
  updated_at?: Date | string;
}