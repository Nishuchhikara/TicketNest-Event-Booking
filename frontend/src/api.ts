import { Booking, EventItem, User } from './types';

const BASE = (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:4000';
let token: string | null = localStorage.getItem('token');

export const setToken = (t: string | null) => {
  token = t;
  t ? localStorage.setItem('token', t) : localStorage.removeItem('token');
};

async function req<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

export const api = {
  register: (b: { name: string; email: string; password: string }) => req('/api/auth/register', 'POST', b),
  login: (b: { email: string; password: string }) => req<{ token: string; user: User }>('/api/auth/login', 'POST', b),
  events: () => req<EventItem[]>('/api/events'),
  search: (qs: string) => req<EventItem[]>(`/api/events/search?${qs}`),
  createEvent: (b: Partial<EventItem>) => req<EventItem>('/api/events', 'POST', b),
  updateEvent: (id: number, b: Partial<EventItem>) => req<EventItem>(`/api/events/${id}`, 'PUT', b),
  deleteEvent: (id: number) => req<void>(`/api/events/${id}`, 'DELETE'),
  addSeats: (id: number, seats: number) => req<EventItem>(`/api/events/${id}/add-seats`, 'POST', { seats }),
  book: (id: number, tickets: number) => req<Booking>(`/api/events/${id}/book`, 'POST', { tickets }),
  myBookings: () => req<Booking[]>('/api/bookings/me'),
  cancel: (id: number) => req<Booking>(`/api/bookings/${id}/cancel`, 'POST'),
};
