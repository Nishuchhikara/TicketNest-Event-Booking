# TicketNest — Event Ticket Booking System

Full-stack TDD kata: a REST API (Node.js + TypeScript + Express + SQLite) and a React + Tailwind single-page app for browsing events, booking tickets and managing events as an admin.

## Features
- Register / login with JWT; protected endpoints; admin-only event management
- Events: create, update, delete, list upcoming, search (name, venue, category, date range, price range), add seats
- Bookings: choose ticket count, total price locked at booking time, cancel (owner only, before the event starts, never twice)
- Business rules enforced in the service layer and covered by tests: unique event code, whole-number ticket count within available seats, no booking of past events, seats returned on cancel
- Responsive UI: "Book" button disabled when sold out / started, "Cancel" shown only when allowed, admin forms for add/edit/delete/add-seats

## Tech
| Layer | Choice |
|---|---|
| API | Express + TypeScript, better-sqlite3 (file-based SQLite), bcryptjs, jsonwebtoken |
| Tests | Jest + Supertest (each test suite runs against a fresh on-disk SQLite file) |
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, React Router |

Design notes: routes are thin; `AuthService`, `EventService`, `BookingService` hold the rules (single responsibility); `createApp({db, jwtSecret, adminEmails})` injects dependencies, which keeps tests isolated. Booking and cancelling run inside DB transactions so seats can never go out of sync.

## Run locally
**Backend**
```bash
cd backend
npm install
ADMIN_EMAILS=admin@example.com npm run dev    # http://localhost:4000
npm run seed                                  # optional demo events
```
Env vars: `PORT` (4000), `DB_FILE` (tickets.db), `JWT_SECRET`, `ADMIN_EMAILS` (comma separated; users registering with these emails become admins).

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:4000
npm run dev              # http://localhost:5173
```
To try admin features, register with `admin@example.com` (or whatever you set in `ADMIN_EMAILS`).

## API
| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/events, /api/events/search | logged in |
| POST / PUT / DELETE | /api/events, /api/events/:id | admin |
| POST | /api/events/:id/add-seats `{seats}` | admin |
| POST | /api/events/:id/book `{tickets}` | logged in |
| GET | /api/bookings/me | logged in |
| POST | /api/bookings/:id/cancel | booking owner |

Search query params: `name, venue, category, from, to, minPrice, maxPrice`.

## Tests
```bash
cd backend && npm test            # run
cd backend && npm run test:coverage
```
Latest result: 3 suites, 37 tests passed; ~96% statement coverage. Full output: [TEST_REPORT.txt](./TEST_REPORT.txt).

## Screenshots
_Add your screenshots here (login, events, booking modal, my bookings, admin)._

## My AI Usage
_Write this section yourself, truthfully, before submitting. Cover: (1) which AI tools you used, (2) how you used them (e.g. scaffolding, generating tests, debugging), (3) your reflection on how AI changed your workflow._
