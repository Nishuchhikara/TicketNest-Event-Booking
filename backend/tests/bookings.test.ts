import request from 'supertest';
import { setup, registerAndLogin, createEvent, past, ADMIN_EMAIL } from './helpers';
import { Database } from 'better-sqlite3';

describe('Bookings', () => {
  const ctx = setup();
  let admin: string; let alice: string; let bob: string;
  beforeAll(async () => {
    admin = await registerAndLogin(ctx.app, ADMIN_EMAIL);
    alice = await registerAndLogin(ctx.app, 'alice@test.com');
    bob = await registerAndLogin(ctx.app, 'bob@test.com');
  });
  afterAll(ctx.cleanup);

  const book = (id: number, token: string, body: unknown) =>
    request(ctx.app).post(`/api/events/${id}/book`).set('Authorization', `Bearer ${token}`).send(body as object);
  const seats = async (id: number) =>
    (await request(ctx.app).get('/api/events').set('Authorization', `Bearer ${alice}`))
      .body.find((e: any) => e.id === id)?.seatsAvailable;

  it('books tickets, stores total price and reduces seats', async () => {
    const ev = (await createEvent(ctx.app, admin, { code: 'B-1', price: 300, seatsAvailable: 10 })).body;
    const res = await book(ev.id, alice, { tickets: 3 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ eventId: ev.id, tickets: 3, totalPrice: 900, status: 'confirmed' });
    expect(res.body.bookedAt).toBeDefined();
    expect(await seats(ev.id)).toBe(7);
  });

  it.each([[0], [-1], [1.5], ['2'], [null]])('rejects invalid ticket count %p', async (tickets) => {
    const ev = (await createEvent(ctx.app, admin, { code: `INV-${String(tickets)}` })).body;
    const res = await book(ev.id, alice, { tickets });
    expect(res.status).toBe(400);
    expect(await seats(ev.id)).toBe(10);
  });

  it('rejects more tickets than seats available and leaves seats unchanged', async () => {
    const ev = (await createEvent(ctx.app, admin, { code: 'B-2', seatsAvailable: 2 })).body;
    const res = await book(ev.id, alice, { tickets: 3 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/seats/i);
    expect(await seats(ev.id)).toBe(2);
  });

  it('can book the last seats (sold out afterwards)', async () => {
    const ev = (await createEvent(ctx.app, admin, { code: 'B-3', seatsAvailable: 2 })).body;
    expect((await book(ev.id, alice, { tickets: 2 })).status).toBe(201);
    expect((await book(ev.id, bob, { tickets: 1 })).status).toBe(400);
  });

  it('rejects booking a past event', async () => {
    const ev = (await createEvent(ctx.app, admin, { code: 'B-4' })).body;
    (ctx.db as Database).prepare('UPDATE events SET date_time = ? WHERE id = ?').run(past(), ev.id);
    const res = await book(ev.id, alice, { tickets: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/started|past/i);
  });

  it('returns 404 for an unknown event and 401 without a token', async () => {
    expect((await book(99999, alice, { tickets: 1 })).status).toBe(404);
    const res = await request(ctx.app).post('/api/events/1/book').send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('keeps the price at the time of booking even if the price changes later', async () => {
    const ev = (await createEvent(ctx.app, admin, { code: 'B-5', price: 100 })).body;
    await book(ev.id, alice, { tickets: 2 });
    await request(ctx.app).put(`/api/events/${ev.id}`).set('Authorization', `Bearer ${admin}`).send({ price: 999 });
    const mine = await request(ctx.app).get('/api/bookings/me').set('Authorization', `Bearer ${alice}`);
    const b = mine.body.find((x: any) => x.eventId === ev.id);
    expect(b.totalPrice).toBe(200);
  });

  it("lists only the logged-in user's bookings, with event info", async () => {
    const ev = (await createEvent(ctx.app, admin, { code: 'B-6' })).body;
    await book(ev.id, bob, { tickets: 1 });
    const res = await request(ctx.app).get('/api/bookings/me').set('Authorization', `Bearer ${bob}`);
    expect(res.status).toBe(200);
    expect(res.body.every((b: any) => b.event && b.event.name)).toBe(true);
    const aliceRes = await request(ctx.app).get('/api/bookings/me').set('Authorization', `Bearer ${alice}`);
    expect(aliceRes.body.find((b: any) => b.eventId === ev.id)).toBeUndefined();
  });

  describe('cancellation', () => {
    it('cancels a booking and returns tickets to seats', async () => {
      const ev = (await createEvent(ctx.app, admin, { code: 'C-1', seatsAvailable: 5 })).body;
      const b = (await book(ev.id, alice, { tickets: 2 })).body;
      expect(await seats(ev.id)).toBe(3);
      const res = await request(ctx.app).post(`/api/bookings/${b.id}/cancel`).set('Authorization', `Bearer ${alice}`);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('cancelled');
      expect(await seats(ev.id)).toBe(5);
    });

    it('cannot cancel twice', async () => {
      const ev = (await createEvent(ctx.app, admin, { code: 'C-2' })).body;
      const b = (await book(ev.id, alice, { tickets: 1 })).body;
      await request(ctx.app).post(`/api/bookings/${b.id}/cancel`).set('Authorization', `Bearer ${alice}`);
      const again = await request(ctx.app).post(`/api/bookings/${b.id}/cancel`).set('Authorization', `Bearer ${alice}`);
      expect(again.status).toBe(400);
      expect(await seats(ev.id)).toBe(10);
    });

    it("cannot cancel someone else's booking", async () => {
      const ev = (await createEvent(ctx.app, admin, { code: 'C-3' })).body;
      const b = (await book(ev.id, alice, { tickets: 1 })).body;
      const res = await request(ctx.app).post(`/api/bookings/${b.id}/cancel`).set('Authorization', `Bearer ${bob}`);
      expect(res.status).toBe(403);
      expect(await seats(ev.id)).toBe(9);
    });

    it('cannot cancel after the event has started', async () => {
      const ev = (await createEvent(ctx.app, admin, { code: 'C-4' })).body;
      const b = (await book(ev.id, alice, { tickets: 1 })).body;
      (ctx.db as Database).prepare('UPDATE events SET date_time = ? WHERE id = ?').run(past(), ev.id);
      const res = await request(ctx.app).post(`/api/bookings/${b.id}/cancel`).set('Authorization', `Bearer ${alice}`);
      expect(res.status).toBe(400);
    });

    it('returns 404 for an unknown booking', async () => {
      const res = await request(ctx.app).post('/api/bookings/99999/cancel').set('Authorization', `Bearer ${alice}`);
      expect(res.status).toBe(404);
    });
  });
});
