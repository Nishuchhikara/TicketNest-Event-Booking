import cors from 'cors';
import express from 'express';
import { DB } from './db';
import { authenticate, errorHandler, idParam, requireAdmin } from './middleware';
import { AuthService } from './services/authService';
import { BookingService } from './services/bookingService';
import { EventService } from './services/eventService';

export interface AppOptions { db: DB; jwtSecret: string; adminEmails?: string[] }

/** Composition root: wires services into Express routes. */
export function createApp({ db, jwtSecret, adminEmails = [] }: AppOptions) {
  const auth = new AuthService(db, jwtSecret, adminEmails);
  const events = new EventService(db);
  const bookings = new BookingService(db);
  const protect = authenticate(auth);

  const app = express();
  app.use(cors());
  app.use(express.json());

  // --- Auth (public)
  app.post('/api/auth/register', (req, res) => res.status(201).json({ user: auth.register(req.body) }));
  app.post('/api/auth/login', (req, res) => res.json(auth.login(req.body)));

  // --- Events (protected). /search must be declared before /:id.
  app.get('/api/events', protect, (_req, res) => res.json(events.listUpcoming()));
  app.get('/api/events/search', protect, (req, res) => res.json(events.search(req.query as any)));
  app.post('/api/events', protect, requireAdmin, (req, res) => res.status(201).json(events.create(req.body)));
  app.put('/api/events/:id', protect, requireAdmin, (req, res) => res.json(events.update(idParam(req.params.id), req.body)));
  app.delete('/api/events/:id', protect, requireAdmin, (req, res) => { events.delete(idParam(req.params.id)); res.status(204).end(); });
  app.post('/api/events/:id/add-seats', protect, requireAdmin, (req, res) =>
    res.json(events.addSeats(idParam(req.params.id), req.body?.seats)));

  // --- Bookings (protected)
  app.post('/api/events/:id/book', protect, (req, res) =>
    res.status(201).json(bookings.book(req.user!.id, idParam(req.params.id), req.body?.tickets)));
  app.get('/api/bookings/me', protect, (req, res) => res.json(bookings.listForUser(req.user!.id)));
  app.post('/api/bookings/:id/cancel', protect, (req, res) =>
    res.json(bookings.cancel(req.user!.id, idParam(req.params.id))));

  app.use(errorHandler);
  return app;
}
