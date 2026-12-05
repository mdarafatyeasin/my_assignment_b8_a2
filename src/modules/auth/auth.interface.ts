export interface IAuth {
  id?: string;
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
  created_at?: Date | string;
  updated_at?: Date | string;
}