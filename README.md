# 🎟️ TicketNest — Event Ticket Booking System

A full-stack event ticket booking platform built using **React, TypeScript, Node.js, Express, and SQLite**. Users can explore upcoming events, book tickets, and manage their bookings. Admins can create and manage events through a dedicated dashboard.

## 🚀 Features

### User Features

- User registration and login with JWT authentication.
- Browse upcoming events.
- Search and filter events.
- Book tickets and view booking details.
- Cancel eligible bookings.
- View personal booking history.

### Admin Features

- Dedicated admin dashboard.
- Create, update, and delete events.
- Add seats to existing events.
- Manage event information.

### Backend Features

- REST API built with Express and TypeScript.
- JWT-based authentication and protected routes.
- Role-based admin authorization.
- SQLite database integration.
- Transaction-based booking and cancellation.
- Input validation and business-rule enforcement.

## 🛠️ Tech Stack

| Layer           | Technologies                 |
| --------------- | ---------------------------- |
| Frontend        | React 18, TypeScript, Vite   |
| Styling         | Tailwind CSS                 |
| Routing         | React Router                 |
| Backend         | Node.js, Express, TypeScript |
| Database        | SQLite, better-sqlite3       |
| Authentication  | JWT, bcryptjs                |
| Testing         | Jest, Supertest              |
| Version Control | Git, GitHub                  |

## 📸 Screenshots

### Upcoming Events

![Upcoming Events](./screenshots/events.png)

### Admin Dashboard

![Admin Dashboard](./screenshots/admin.png)

### My Bookings

![My Bookings](./screenshots/bookings.png)

## 📂 Project Structure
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
├── screenshots/
├── README.md
├── TEST_REPORT.txt
└── .gitignore
```

## ⚙️ Installation & Setup

### Prerequisites

- Node.js (22 recommended)
- npm
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/Nishuchhikara/TicketNest-Event-Booking.git
cd TicketNest-Event-Booking
```

### 2. Backend Setup
```bash
cd backend
npm install
```

For Windows PowerShell:
```powershell
$env:ADMIN_EMAILS="admin@example.com"
npm run dev
```

For macOS/Linux:
```bash
ADMIN_EMAILS=admin@example.com npm run dev
```

Backend runs at `http://localhost:4000`.

Optional demo data:
```bash
npm run seed
```

### 3. Frontend Setup

Open a new terminal:
```bash
cd frontend
npm install
```

Copy the example environment file:

Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

macOS/Linux:
```bash
cp .env.example .env
```

Set `VITE_API_URL` in the `.env` file:
```env
VITE_API_URL=http://localhost:4000
```

Start the frontend:
```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

**Admin access:** Register using an email included in the backend's `ADMIN_EMAILS` environment variable.

## 🔗 API Endpoints

| Method | Endpoint                    | Access        |
| ------ | --------------------------- | ------------- |
| POST   | `/api/auth/register`        | Public        |
| POST   | `/api/auth/login`           | Public        |
| GET    | `/api/events`               | Authenticated |
| GET    | `/api/events/search`        | Authenticated |
| POST   | `/api/events`               | Admin         |
| PUT    | `/api/events/:id`           | Admin         |
| DELETE | `/api/events/:id`           | Admin         |
| POST   | `/api/events/:id/add-seats` | Admin         |
| POST   | `/api/events/:id/book`      | Authenticated |
| GET    | `/api/bookings/me`          | Authenticated |
| POST   | `/api/bookings/:id/cancel`  | Booking owner |

Search filters include name, venue, category, date range, and price range.

## 🧪 Testing

The backend uses Jest and Supertest.

Run tests:
```bash
cd backend
npm test
```

Run coverage:
```bash
npm run test:coverage
```

**Reported test results:** 3 test suites and 37 passing tests, with approximately 96% statement coverage.

See [TEST_REPORT.txt](./TEST_REPORT.txt) for the test report.

## 🤖 My AI Usage

I used **ChatGPT** as a learning and development assistant while working on this project.

- Used it for step-by-step guidance with project setup and troubleshooting.
- Asked for explanations of the backend flow, authentication, booking logic, and automated tests.
- Used assistance to review and improve project documentation.
- Used it to understand Git and GitHub workflows.

**My reflection:** AI assistance helped me learn unfamiliar tools and investigate issues more efficiently. I am responsible for reviewing the project, running the tests, and understanding the code. I should be able to explain the implementation and verify its behaviour independently.

For a record of the AI-assisted work documented in this repository, see the [prompts folder](./prompts/README.md). This folder is a concise record, not an unedited export of every conversation.

## 👨‍💻 Author

**Nishu Chhikara**

GitHub: [Nishuchhikara](https://github.com/Nishuchhikara)

---

⭐ If you find this project useful, feel free to explore the repository.
