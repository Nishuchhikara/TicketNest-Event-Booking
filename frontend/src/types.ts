export interface User { id: number; name: string; email: string; role: 'user' | 'admin' }
export interface EventItem {
  id: number; code: string; name: string; venue: string; category: string;
  dateTime: string; price: number; seatsAvailable: number;
}
export interface Booking {
  id: number; eventId: number; tickets: number; totalPrice: number;
  bookedAt: string; status: 'confirmed' | 'cancelled'; event?: EventItem;
}
