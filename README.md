# Job Application Tracker

A simple MERN app (MongoDB, Express, React, Node) for tracking job applications. You can add, view, edit and delete applications, filter by status, search by company or role, and spot applications that need a follow-up.

## Features

- Add, view, edit and delete job applications
- Fields: company, role, status (Applied, Interview, Offer, Rejected), date applied, job link, notes, last updated
- Filter by status and search by company or role
- Applications at **Applied** or **Interview** with no update for 7+ days are highlighted in orange ("needs follow-up")
- Count chips in the top bar and a colour legend for the statuses

## Folder structure

```
server/                 Express + Mongoose API
  src/
    app.js              Express app (used by tests)
    server.js           Connects to MongoDB and starts the server
    config/db.js        MongoDB connection
    models/             Mongoose model
    controllers/        Request handlers
    routes/             API routes
    middleware/         Validation and the central error handler
  tests/                Jest + Supertest tests
  .env.example          Example environment variables
client/                 React app (Vite)
  src/
    api/                Functions that call the API
    components/         React components
    utils/isStale.js    The 7-day follow-up rule
```

## Requirements

- Node.js 18 or newer
- A MongoDB database (a free MongoDB Atlas cluster or a local MongoDB)

## Setup

1. Install the dependencies:

   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. Create the server environment file:

   ```bash
   cd server
   cp .env.example .env
   ```

   Open `server/.env` and set `MONGO_URI` to your MongoDB connection string. `PORT` defaults to 5000.

   > `.env` is ignored by git. Never commit it, and never put real credentials in `.env.example` or in other tracked files.

## Run it

Start the API and the client in two terminals:

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: client on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173. In development the client sends `/api` requests to the server on port 5000.

## Tests

```bash
cd server
npm test
```

The tests use Jest, Supertest and an in-memory MongoDB, so they do not need your real database. The first run may take a little longer while the in-memory MongoDB downloads.

## Build the client

```bash
cd client
npm run build
```

## API

Base path: `/api/applications`

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET | `/api/applications` | List applications. Optional `?status=Applied` and `?search=acme` (matches company or role, ignoring case) |
| GET | `/api/applications/:id` | Get one application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

Fields: `company` and `role` (required), `status` (`Applied`, `Interview`, `Offer` or `Rejected`, default `Applied`), `dateApplied` (date, default today), `jobLink` (URL, optional), `notes` (optional). `lastUpdated` is set by the server on every create and edit; any value sent by the client is ignored.

Errors are returned as JSON, for example:

```json
{ "message": "Validation failed", "errors": [{ "field": "company", "message": "company is required" }] }
```

- `400`: validation failed, invalid id or invalid JSON
- `404`: application or route not found
- `500`: unexpected server error

## Environment variables

| Name | Description |
| ---- | ----------- |
| `MONGO_URI` | MongoDB connection string (required) |
| `PORT` | Server port (default 5000) |
