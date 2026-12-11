import { DB } from '../db';
import { HttpError } from '../errors';
import { requireTickets } from '../validation';
import { EventDto, toEvent } from './eventService';
import { hasEnoughSeats } from '../bookingRules';

export interface BookingDto {
  id: number; userId: number; eventId: number; tickets: number;
  totalPrice: number; bookedAt: string; status: 'confirmed' | 'cancelled';
  event?: EventDto;
}

const toBooking = (r: any): BookingDto => ({
  id: r.id, userId: r.user_id, eventId: r.event_id, tickets: r.tickets,
  totalPrice: r.total_price, bookedAt: r.booked_at, status: r.status,
});

/** Booking and cancellation. Each mutation runs in a transaction so seats never go out of sync. */
export class BookingService {
  constructor(private db: DB) {}

  book(userId: number, eventId: number, ticketsInput: unknown): BookingDto {
    const tickets = requireTickets(ticketsInput);
    return this.db.transaction(() => {
      const ev: any = this.db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
      if (!ev) throw new HttpError(404, 'Event not found');
      if (new Date(ev.date_time).getTime() <= Date.now())
        throw new HttpError(400, 'This event has already started or passed');
      const availableSeats = ev.seats_available;
      if (!hasEnoughSeats(tickets, availableSeats))
        throw new HttpError(400, `Only ${availableSeats} seats available`);
      this.db.prepare('UPDATE events SET seats_available = seats_available - ? WHERE id = ?').run(tickets, eventId);
      const info = this.db.prepare(
        'INSERT INTO bookings (user_id,event_id,tickets,total_price,booked_at,status) VALUES (?,?,?,?,?,?)'
      ).run(userId, eventId, tickets, ev.price * tickets, new Date().toISOString(), 'confirmed');
      return this.getById(Number(info.lastInsertRowid));
    })();
  }

  private getById(id: number): BookingDto {
    const row = this.db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!row) throw new HttpError(404, 'Booking not found');
    return toBooking(row);
  }

  listForUser(userId: number): BookingDto[] {
    const rows: any[] = this.db.prepare(
      `SELECT b.*, e.code e_code, e.name e_name, e.venue e_venue, e.category e_category,
              e.date_time e_date_time, e.price e_price, e.seats_available e_seats
       FROM bookings b JOIN events e ON e.id = b.event_id
       WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`
    ).all(userId);
    return rows.map(r => ({
      ...toBooking(r),
      event: toEvent({ id: r.event_id, code: r.e_code, name: r.e_name, venue: r.e_venue,
        category: r.e_category, date_time: r.e_date_time, price: r.e_price, seats_available: r.e_seats }),
    }));
  }

  cancel(userId: number, bookingId: number): BookingDto {
    return this.db.transaction(() => {
      const b = this.getById(bookingId);
      if (b.userId !== userId) throw new HttpError(403, 'You can only cancel your own bookings');
      if (b.status === 'cancelled') throw new HttpError(400, 'Booking is already cancelled');
      const ev: any = this.db.prepare('SELECT date_time FROM events WHERE id = ?').get(b.eventId);
      if (new Date(ev.date_time).getTime() <= Date.now())
        throw new HttpError(400, 'Cannot cancel after the event has started');
      this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
      this.db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(b.tickets, b.eventId);
      return this.getById(bookingId);
    })();
  }
}
