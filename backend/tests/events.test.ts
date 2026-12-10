import request from 'supertest';
import { setup, registerAndLogin, createEvent, eventPayload, future, past, ADMIN_EMAIL } from './helpers';

describe('Events', () => {
  const ctx = setup();
  let admin: string; let user: string;
  beforeAll(async () => {
    admin = await registerAndLogin(ctx.app, ADMIN_EMAIL);
    user = await registerAndLogin(ctx.app, 'user@test.com');
  });
  afterAll(ctx.cleanup);

  it('admin can create an event', async () => {
    const res = await createEvent(ctx.app, admin);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ code: 'EVT-1', name: 'Rock Night', seatsAvailable: 10, price: 500 });
    expect(res.body.id).toBeDefined();
  });

  it('non-admin cannot create an event', async () => {
    const res = await createEvent(ctx.app, user, { code: 'EVT-X' });
    expect(res.status).toBe(403);
  });

  it('rejects a duplicate event code', async () => {
    const res = await createEvent(ctx.app, admin, { code: 'EVT-1' });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/code/i);
  });

  it('rejects invalid event data', async () => {
    const res = await createEvent(ctx.app, admin, { code: 'BAD', price: -5, seatsAvailable: 1.5 });
    expect(res.status).toBe(400);
  });

  it('lists only upcoming events', async () => {
    await createEvent(ctx.app, admin, { code: 'OLD', name: 'Old Show', dateTime: past() });
    const res = await request(ctx.app).get('/api/events').set('Authorization', `Bearer ${user}`);
    expect(res.status).toBe(200);
    const codes = res.body.map((e: any) => e.code);
    expect(codes).toContain('EVT-1');
    expect(codes).not.toContain('OLD');
  });

  it('searches by name, venue, category, date range and price range', async () => {
    await createEvent(ctx.app, admin, { code: 'CONF-1', name: 'Dev Summit', venue: 'Expo Hall',
      category: 'conference', price: 2000, dateTime: future(30) });
    const get = (qs: string) => request(ctx.app).get(`/api/events/search?${qs}`).set('Authorization', `Bearer ${user}`);

    expect((await get('name=summit')).body.map((e: any) => e.code)).toEqual(['CONF-1']);
    expect((await get('venue=arena')).body.map((e: any) => e.code)).toEqual(['EVT-1']);
    expect((await get('category=conference')).body.map((e: any) => e.code)).toEqual(['CONF-1']);
    expect((await get('minPrice=1000')).body.map((e: any) => e.code)).toEqual(['CONF-1']);
    expect((await get('maxPrice=1000')).body.map((e: any) => e.code)).toEqual(['EVT-1']);
    const from = encodeURIComponent(future(20));
    expect((await get(`from=${from}`)).body.map((e: any) => e.code)).toEqual(['CONF-1']);
    const to = encodeURIComponent(future(10));
    expect((await get(`to=${to}`)).body.map((e: any) => e.code)).toEqual(['EVT-1']);
  });

  it('admin can update an event', async () => {
    const created = await createEvent(ctx.app, admin, { code: 'UPD-1' });
    const res = await request(ctx.app).put(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${admin}`).send({ name: 'Renamed', price: 750 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Renamed', price: 750, code: 'UPD-1' });
  });

  it('rejects updating to an existing code', async () => {
    const created = await createEvent(ctx.app, admin, { code: 'UPD-2' });
    const res = await request(ctx.app).put(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${admin}`).send({ code: 'EVT-1' });
    expect(res.status).toBe(409);
  });

  it('allows an update that keeps the same code', async () => {
    const created = await createEvent(ctx.app, admin, { code: 'UPD-3' });
    const res = await request(ctx.app).put(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${admin}`).send({ code: 'UPD-3', venue: 'New Venue' });
    expect(res.status).toBe(200);
  });

  it('non-admin cannot update or delete; unknown id returns 404', async () => {
    const created = await createEvent(ctx.app, admin, { code: 'PERM-1' });
    const put = await request(ctx.app).put(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${user}`).send({ name: 'x' });
    const del = await request(ctx.app).delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${user}`);
    const missing = await request(ctx.app).put('/api/events/99999')
      .set('Authorization', `Bearer ${admin}`).send({ name: 'x' });
    expect([put.status, del.status, missing.status]).toEqual([403, 403, 404]);
  });

  it('admin can delete an event', async () => {
    const created = await createEvent(ctx.app, admin, { code: 'DEL-1' });
    const res = await request(ctx.app).delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${admin}`);
    expect(res.status).toBe(204);
    const again = await request(ctx.app).delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${admin}`);
    expect(again.status).toBe(404);
  });

  it('admin can add seats; invalid amounts are rejected', async () => {
    const created = await createEvent(ctx.app, admin, { code: 'SEAT-1', seatsAvailable: 5 });
    const ok = await request(ctx.app).post(`/api/events/${created.body.id}/add-seats`)
      .set('Authorization', `Bearer ${admin}`).send({ seats: 50 });
    expect(ok.status).toBe(200);
    expect(ok.body.seatsAvailable).toBe(55);
    const bad = await request(ctx.app).post(`/api/events/${created.body.id}/add-seats`)
      .set('Authorization', `Bearer ${admin}`).send({ seats: 0 });
    expect(bad.status).toBe(400);
    const forbidden = await request(ctx.app).post(`/api/events/${created.body.id}/add-seats`)
      .set('Authorization', `Bearer ${user}`).send({ seats: 5 });
    expect(forbidden.status).toBe(403);
  });

  it('eventPayload helper sanity', () => {
    expect(eventPayload().seatsAvailable).toBe(10);
  });
});
