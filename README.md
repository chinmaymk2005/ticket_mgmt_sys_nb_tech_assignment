# Support Ticket Management System

A full-stack support ticket application where users can raise and manage their own support tickets, and an administrator can view, filter, search, and update all tickets.

## Live Demo

Frontend: https://neural-bits-support.netlify.app

Backend API: https://ticket-mgmt-sys-nb-tech-assignment.onrender.com

The deployed application uses MongoDB Atlas. Demo accounts and sample tickets are already seeded in the deployed database.

## Features

- **Authentication** — register, log in, log out (JWT). Registrations always create regular users; a seeded admin account is provided.
- **User dashboard** — create tickets, view own tickets, view ticket details, edit/delete own tickets while they are `open`.
- **Admin dashboard** (`/admin`) — view all tickets across all users, filter by status and priority, search by title, and update ticket status (`open`, `in_progress`, `resolved`).
- **Ticket form** — title, description, priority (low / medium / high), category. Creator, status, and timestamps are set automatically; default status is `open`.
- **Responsive UI** — works on desktop and mobile, with validation errors, empty states, and success/failure messages.

## Tech stack

- **Frontend**: React 19, Vite, React Router, Axios, Tailwind CSS 4, lucide-react icons
- **Backend**: Node.js, Express 5, JWT (`jsonwebtoken`), `bcryptjs` for password hashing, `cors`, `dotenv`
- **Database**: MongoDB with Mongoose

## Project structure

```
├── backend/
│   ├── controllers/   # auth, ticket, and admin ticket logic
│   ├── middleware/    # auth + role authorization, error handler
│   ├── models/        # User, Ticket schemas
│   ├── routes/        # auth, ticket, admin ticket routes
│   ├── scripts/       # seed.js (admin + demo users + sample tickets)
│   └── server.js
└── frontend/
    └── src/
        ├── components/  # common UI + layout
        ├── pages/       # user and admin pages
        ├── services/    # api, auth, ticket, adminTicket services
        └── utils/       # constants, auth helpers
```

## Prerequisites

- Node.js 20.19+ (Vite 8 requirement; Node 22.12+ also works)
- MongoDB (local instance or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

## Installation

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/support-desk
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=7d
```

Install dependencies and start:

```bash
npm run seed   # Creates admin, demo users, and sample tickets
npm run dev    # Starts the backend
```

API base URL: `http://localhost:5000/api/v1`

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

`frontend/.env` should point at the backend:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

App runs at `http://localhost:5173`.

## Demo credentials

Created by `npm run seed` (safe to re-run — skips existing records):

| Role  | Username | Password    |
|-------|----------|-------------|
| Admin | `admin`  | `Admin@123` |
| User  | `alice`  | `Demo@1234` |
| User  | `bob`    | `Demo@1234` |
| User  | `carol`  | `Demo@1234` |

The admin password can be overridden with the `SEED_ADMIN_PASSWORD` env var before seeding.

### Database Setup

This project uses MongoDB with Mongoose schemas. Configure your MongoDB connection string in `backend/.env`, then run `npm run seed` from the backend directory to create the admin account, demo users, and sample tickets.

The seed script skips existing records when re-run.

## API overview

| Method | Endpoint                        | Access      | Description                        |
|--------|---------------------------------|-------------|------------------------------------|
| POST   | `/api/v1/auth/register`         | public      | Register (always role `user`)      |
| POST   | `/api/v1/auth/login`            | public      | Login, returns JWT                 |
| GET    | `/api/v1/auth/me`               | auth        | Current user                       |
| POST   | `/api/v1/auth/logout`           | auth        | Logout                             |
| GET    | `/api/v1/tickets`               | auth        | Own tickets (optional `?status=`)  |
| POST   | `/api/v1/tickets`               | auth        | Create ticket                      |
| GET    | `/api/v1/tickets/:id`           | auth        | Own ticket details                 |
| PATCH  | `/api/v1/tickets/:id`           | auth        | Edit own open ticket               |
| DELETE | `/api/v1/tickets/:id`           | auth        | Delete own open ticket             |
| GET    | `/api/v1/admin/tickets`         | admin       | All tickets (`?status&priority&search`) |
| GET    | `/api/v1/admin/tickets/:id`     | admin       | Any ticket details                 |
| PATCH  | `/api/v1/admin/tickets/:id/status` | admin    | Update status (open/in_progress/resolved) |

## Security notes

- Passwords are hashed with bcrypt (cost 12) and never returned by the API.
- JWT bearer auth on all protected routes; role check via `authorize('admin')`.
- Users can only read/update/delete tickets they created (enforced in DB queries, not just the UI).
- Ticket search input is regex-escaped server-side; all inputs validated on the backend.

## Known limitations

- No pagination on ticket lists yet 
- No automated test suite.
- Admin cannot delete tickets (only change status).
- No email notifications for ticket updates.
- The navbar search covers tickets only — it navigates to the tickets list filtered by subject/title; it does not search users/customers.

## AI assistance disclosure

AI tool (Devin) was used as development assistant during this project, primarily for boilerplate code, initial setup, code structuring and implementation support.

I independently defined the core business logic, application requirements, API behaviour and technical approach. I provided implementation instructions, reviewed the generated code, made technical decisions, and verified the functionality.

## License

For assessment purposes only.
