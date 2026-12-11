# 🎟️ TicketNest — Event Ticket Booking System

A full-stack event ticket booking platform built using **React, TypeScript, Node.js, Express, and SQLite**. Users can explore upcoming events, book tickets, and manage their bookings. Admins can create and manage events through a dedicated dashboard.

## Features
- User registration and login with JWT authentication.
- Browse, search, and filter upcoming events.
- Book tickets, view booking history, and cancel eligible bookings.
- Admin dashboard to create, update, delete events, and add seats.
- Express/TypeScript REST API with SQLite persistence and protected routes.

## Tech Stack
| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express, TypeScript |
| Database | SQLite, better-sqlite3 |
| Authentication | JWT, bcryptjs |
| Testing | Jest, Supertest, Node.js test runner |

## Project Structure
```text
TicketNest-Event-Booking/
├── backend/
│   ├── src/
│   ├── tests/
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── prompts/
├── README.md
├── TEST_REPORT.txt
└── .gitignore
```

## Installation & Setup
### Prerequisites
- Node.js 22.6+ (Node 22 recommended)
- npm
- Git

### Clone
```bash
git clone https://github.com/Nishuchhikara/TicketNest-Event-Booking.git
cd TicketNest-Event-Booking
```

### Backend
```bash
cd backend
npm install
```
Windows PowerShell:
```powershell
$env:ADMIN_EMAILS="admin@example.com"
npm run dev
```
macOS/Linux:
```bash
ADMIN_EMAILS=admin@example.com npm run dev
```
Backend default URL: `http://localhost:4000`.

Optional demo data:
```bash
npm run seed
```

### Frontend
Open another terminal:
```bash
cd frontend
npm install
```
Windows PowerShell:
```powershell
Copy-Item .env.example .env
```
macOS/Linux:
```bash
cp .env.example .env
```
Set the API URL in `.env`:
```env
VITE_API_URL=http://localhost:4000
```
Start the frontend:
```bash
npm run dev
```
Frontend default URL: `http://localhost:5173`.

**Admin access:** Register using an email included in the backend's `ADMIN_EMAILS` environment variable.

## API Endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/events/:id/book` | Authenticated |
| GET | `/api/bookings/me` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Booking owner |

Search filters include name, venue, category, date range, and price range.

## Testing
Run the full backend suite:
```bash
cd backend
npm test
npm run test:coverage
```
Run the focused seat-rule TDD tests:
```bash
npm run test:rules
```

The seat-availability rule has a separate, genuine Red-Green-Refactor sequence. See [the TDD evidence log](./prompts/tdd-practice-log.md). That limited sequence does not establish that the original application was developed test-first.

**Latest full-suite verification:** Not verified in the latest environment. See [TEST_REPORT.txt](./TEST_REPORT.txt) for the actual command outcome and the distinction between historical and current results.

## AI Tool Usage and Provenance
- **Original application generation:** The project owner has clarified that Claude generated the original backend, backend tests, and frontend. This attribution is based on the owner's statement; the original Claude conversations have not been independently recovered in this repository.
- **Later repository assistance:** ChatGPT was used for subsequent repository review, documentation corrections, Git/GitHub workflow guidance, and the new seat-availability TDD example. The relevant later commits include ChatGPT co-author trailers.
- **Conversation evidence:** `prompts/` currently contains summaries and status notes, not complete original conversation exports. The original Claude export or public share link has not been supplied, so it is not included or represented as if it existed. Add the unedited original export or its genuine share URL when available. Do not fabricate chat content, prompts, timestamps, or links.

## TDD / Commit History
The original authentication, event, and booking implementation was not committed as a complete historical Red-Green-Refactor sequence. Its original development chronology cannot honestly be reconstructed after the fact. Only the later seat-availability rule has a genuine, documented Red-Green-Refactor sequence.

## Author
**Nishu Chhikara**  
GitHub: [Nishuchhikara](https://github.com/Nishuchhikara)
