import { HttpError } from './errors';

const bad = (msg: string) => new HttpError(400, msg);

export const isWholeNumber = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);

export function requireString(v: unknown, field: string): string {
  if (typeof v !== 'string' || v.trim() === '') throw bad(`${field} is required`);
  return v.trim();
}

export function requireDate(v: unknown, field: string): string {
  const d = typeof v === 'string' ? new Date(v) : new Date(NaN);
  if (isNaN(d.getTime())) throw bad(`${field} must be a valid date-time`);
  return d.toISOString();
}

export function requirePrice(v: unknown): number {
  if (typeof v !== 'number' || !isFinite(v) || v < 0) throw bad('price must be a number >= 0');
  return v;
}

export function requireSeats(v: unknown, field = 'seatsAvailable', min = 0): number {
  if (!isWholeNumber(v) || v < min) throw bad(`${field} must be a whole number >= ${min}`);
  return v;
}

export function requireTickets(v: unknown): number {
  if (!isWholeNumber(v) || v < 1) throw bad('tickets must be a whole number of at least 1');
  return v;
}

export function validateRegistration(body: any) {
  const name = requireString(body?.name, 'name');
  const email = requireString(body?.email, 'email').toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw bad('email is not valid');
  if (typeof body?.password !== 'string' || body.password.length < 6)
    throw bad('password must be at least 6 characters');
  return { name, email, password: body.password as string };
}
