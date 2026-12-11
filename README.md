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

### 1. Clone the repository

```bash
git clone https://github.com/Nishuchhikara/TicketNest-Event-Booking.git
cd TicketNest-Event-Booking
```

### 2. Backend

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

### 3. Frontend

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

The backend uses Jest and Supertest.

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

**Focused test result:** 3 seat-availability rule tests passed after the Green and Refactor commits. This focused test does not replace running the complete backend suite.

**Full-suite verification status:** The repository previously contained a report claiming 37 passing tests and approximately 96% statement coverage. Those figures have not been independently rerun and verified during this work. Treat `TEST_REPORT.txt` as a previously recorded report, not a fresh test run.

## My AI Usage

ChatGPT was used in the work recorded for this repository to help review and correct documentation, inspect repository requirements, and explain Git/GitHub workflow and submission evidence. The documentation and TDD commits that used ChatGPT assistance include a co-author trailer.

The original implementation's complete AI-tool provenance and original conversation exports are not available in the records currently present in this repository. This README does not guess which tool generated particular source files. If original records for another AI tool were used to create or test the application, add that tool and its unedited conversation export or share link here before submission.

The files in `prompts/` are explicitly summaries/status notes, **not full chat exports**. They do not satisfy a requirement for complete original AI conversation histories.

## TDD / Commit History

A genuine, newly performed Red-Green-Refactor example now exists for the seat-availability rule. See [the TDD evidence log](./prompts/tdd-practice-log.md) for the test commands, observed results, and commit links. This limited sequence does not establish that the original full application was developed test-first.

## Author

**Nishu Chhikara**  
GitHub: [Nishuchhikara](https://github.com/Nishuchhikara)
