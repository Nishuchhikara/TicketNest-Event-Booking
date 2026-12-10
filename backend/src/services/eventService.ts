import { DB } from '../db';
import { HttpError } from '../errors';
import { requireDate, requirePrice, requireSeats, requireString } from '../validation';

export interface EventDto {
  id: number; code: string; name: string; venue: string; category: string;
  dateTime: string; price: number; seatsAvailable: number;
}

export const toEvent = (r: any): EventDto => ({
  id: r.id, code: r.code, name: r.name, venue: r.venue, category: r.category,
  dateTime: r.date_time, price: r.price, seatsAvailable: r.seats_available,
});

export interface SearchFilters {
  name?: string; venue?: string; category?: string;
  from?: string; to?: string; minPrice?: string; maxPrice?: string;
}

/** Event CRUD, search and seat management. */
export class EventService {
  constructor(private db: DB) {}

  private assertCodeFree(code: string, exceptId?: number) {
    const row: any = this.db.prepare('SELECT id FROM events WHERE code = ?').get(code);
    if (row && row.id !== exceptId) throw new HttpError(409, `Event code "${code}" already exists`);
  }

  get(id: number): EventDto {
    const row = this.db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    if (!row) throw new HttpError(404, 'Event not found');
    return toEvent(row);
  }

  create(body: any): EventDto {
    const e = {
      code: requireString(body?.code, 'code'),
      name: requireString(body?.name, 'name'),
      venue: requireString(body?.venue, 'venue'),
      category: requireString(body?.category, 'category').toLowerCase(),
      dateTime: requireDate(body?.dateTime, 'dateTime'),
      price: requirePrice(body?.price),
      seatsAvailable: requireSeats(body?.seatsAvailable),
    };
    this.assertCodeFree(e.code);
    const info = this.db.prepare(
      'INSERT INTO events (code,name,venue,category,date_time,price,seats_available) VALUES (?,?,?,?,?,?,?)'
    ).run(e.code, e.name, e.venue, e.category, e.dateTime, e.price, e.seatsAvailable);
    return this.get(Number(info.lastInsertRowid));
  }

  update(id: number, body: any): EventDto {
    const cur = this.get(id);
    const next = {
      code: body?.code !== undefined ? requireString(body.code, 'code') : cur.code,
      name: body?.name !== undefined ? requireString(body.name, 'name') : cur.name,
      venue: body?.venue !== undefined ? requireString(body.venue, 'venue') : cur.venue,
      category: body?.category !== undefined ? requireString(body.category, 'category').toLowerCase() : cur.category,
      dateTime: body?.dateTime !== undefined ? requireDate(body.dateTime, 'dateTime') : cur.dateTime,
      price: body?.price !== undefined ? requirePrice(body.price) : cur.price,
      seatsAvailable: body?.seatsAvailable !== undefined ? requireSeats(body.seatsAvailable) : cur.seatsAvailable,
    };
    this.assertCodeFree(next.code, id);
    this.db.prepare(
      'UPDATE events SET code=?,name=?,venue=?,category=?,date_time=?,price=?,seats_available=? WHERE id=?'
    ).run(next.code, next.name, next.venue, next.category, next.dateTime, next.price, next.seatsAvailable, id);
    return this.get(id);
  }

  delete(id: number): void {
    this.get(id);
    this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
  }

  addSeats(id: number, seats: unknown): EventDto {
    const n = requireSeats(seats, 'seats', 1);
    this.get(id);
    this.db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(n, id);
    return this.get(id);
  }

  /** Upcoming events only, soonest first. */
  listUpcoming(): EventDto[] {
    return this.search({});
  }

  search(f: SearchFilters): EventDto[] {
    const where: string[] = ['date_time > ?'];
    const args: unknown[] = [new Date().toISOString()];
    const like = (col: string, v?: string) => {
      if (v) { where.push(`LOWER(${col}) LIKE ?`); args.push(`%${v.toLowerCase()}%`); }
    };
    like('name', f.name); like('venue', f.venue);
    if (f.category) { where.push('LOWER(category) = ?'); args.push(f.category.toLowerCase()); }
    if (f.from) { where.push('date_time >= ?'); args.push(requireDate(f.from, 'from')); }
    if (f.to) { where.push('date_time <= ?'); args.push(requireDate(f.to, 'to')); }
    const num = (v: string, field: string) => {
      const n = Number(v);
      if (!isFinite(n)) throw new HttpError(400, `${field} must be a number`);
      return n;
    };
    if (f.minPrice) { where.push('price >= ?'); args.push(num(f.minPrice, 'minPrice')); }
    if (f.maxPrice) { where.push('price <= ?'); args.push(num(f.maxPrice, 'maxPrice')); }
    const rows = this.db.prepare(`SELECT * FROM events WHERE ${where.join(' AND ')} ORDER BY date_time ASC`).all(...args);
    return rows.map(toEvent);
  }
}
