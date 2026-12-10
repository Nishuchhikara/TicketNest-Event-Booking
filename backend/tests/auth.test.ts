import request from 'supertest';
import { setup } from './helpers';

describe('Auth', () => {
  const ctx = setup();
  afterAll(ctx.cleanup);

  it('registers a new user without leaking the password hash', async () => {
    const res = await request(ctx.app).post('/api/auth/register')
      .send({ name: 'Nishu', email: 'n@x.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'n@x.com', role: 'user' });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects duplicate email', async () => {
    const body = { name: 'A', email: 'dup@x.com', password: 'secret123' };
    await request(ctx.app).post('/api/auth/register').send(body);
    const res = await request(ctx.app).post('/api/auth/register').send(body);
    expect(res.status).toBe(409);
  });

  it('rejects invalid registration input', async () => {
    const res = await request(ctx.app).post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: '123' });
    expect(res.status).toBe(400);
  });

  it('logs in and returns a JWT', async () => {
    await request(ctx.app).post('/api/auth/register')
      .send({ name: 'L', email: 'l@x.com', password: 'secret123' });
    const res = await request(ctx.app).post('/api/auth/login')
      .send({ email: 'l@x.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('rejects wrong password', async () => {
    const res = await request(ctx.app).post('/api/auth/login')
      .send({ email: 'l@x.com', password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  it('blocks protected routes without a token', async () => {
    const res = await request(ctx.app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('blocks protected routes with a bad token', async () => {
    const res = await request(ctx.app).get('/api/events').set('Authorization', 'Bearer junk');
    expect(res.status).toBe(401);
  });
});
