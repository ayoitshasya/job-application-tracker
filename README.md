# Job Application Tracker

[![CI](https://github.com/ayoitshasya/job-application-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/ayoitshasya/job-application-tracker/actions/workflows/ci.yml)

A simple MERN app (MongoDB, Express, React, Node) for tracking job applications. You can add, view, edit and delete applications, filter by status, search by company or role, and spot applications that need a follow-up.

## Tech stack

- **Frontend:** React 18, Vite 5, plain CSS (CSS variables in `App.css`)
- **Backend:** Node.js, Express
- **Database:** MongoDB (Atlas) with Mongoose
- **Validation:** express-validator on the API plus Mongoose schema validation
- **Testing:** Jest, Supertest, mongodb-memory-server (21 server tests)

## Screenshots

| | |
| --- | --- |
| ![Application list with a follow-up highlight](docs/screenshots/01-list-stale-row.png) | ![Filter by status](docs/screenshots/04-filter-by-status.png) |
| Colour coded list. The orange row has had no update for 7+ days. | Filter by status. |
| ![Search](docs/screenshots/05-search.png) | ![Delete confirmation](docs/screenshots/03-delete-dialog.png) |
| Search by company or role. | Custom delete confirmation. |
| ![Server validation error](docs/screenshots/12-server-validation-error.png) | ![All statuses](docs/screenshots/06-list-all-statuses.png) |
| The API rejects an `ftp://` job link and the page shows its message. | All four statuses in one list. |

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

## Architecture

```
Browser (React + Vite, port 5173)
        |
        |  fetch("/api/applications")   (Vite dev proxy to port 5000)
        v
Express API (port 5000)
   routes -> validation middleware -> controller -> Mongoose model
        |
        v
MongoDB Atlas (database: jobtracker)
```

- **Routes** map each URL and method to a controller function.
- **Validation middleware** (express-validator) checks every request body and query before the controller runs. Invalid input gets a `400` with a list of field errors.
- **Controllers** hold the logic: build the filter from `?status=` and `?search=`, allow only whitelisted fields, and set `lastUpdated` on the server on every create and edit.
- **Model** (Mongoose) is a second layer of validation: required fields, the status list, and the default date.
- **Central error handler** turns validation errors, bad ids, invalid JSON and unexpected errors into a consistent JSON `{ message, errors? }` response.
- **Client** keeps the list in React state, calls the API through one small `request()` wrapper, and decides locally which rows are "stale" using `utils/isStale.js`.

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

## Run with Docker

```bash
docker compose up --build
```

Then open http://localhost:8080. To stop everything:

```bash
docker compose down
```

![App running in Docker](docs/screenshots/14-docker-running.png)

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

## Known limitations

This is a small, personal, local app. Things I would do before deploying it:

- **No authentication.** Anyone who can reach the API can read and change every application. I would add a login or API key first.
- **No rate limiting or security headers** (for example `express-rate-limit` and `helmet`), and the list endpoint has no paging.
- **CORS is restricted** to `http://localhost:5173` by default. Set `CLIENT_ORIGIN` for another front end address.
- **Field length limits are enforced only by the server.** The form does not stop you typing more, so a too long value shows the server's error message at the top of the page.
- **Dependencies are not fully audited.** `npm audit` reports vulnerabilities, mostly in dev tooling (Jest and related packages). I did not run `npm audit fix --force` because it can break the project.
- **Database user and network access.** My Atlas user has broad privileges and the access list contains my own IP only. A real deployment needs a least-privilege user and the right network rules.
- **Smaller known issues.** Search results can arrive out of order on a slow network. If the server is down, the page shows a generic error instead of a clear "cannot reach the server" message. Calling the API directly with an empty body can return a duplicated validation message.
- **Needs internet** for the Google Fonts link and for the first test run (mongodb-memory-server downloads a MongoDB binary).
- **Dates** are shown as dd/mm/yyyy in UTC so they never shift by a day. There are no client side tests and no deployment yet.
- **The Docker MongoDB has no authentication.** It is meant for local use only. A real deployment needs a database user, a password, and no public port.

## AI development experience

I used the **Code0 VS Code extension** (Planned mode for the plan, Normal mode for reviewing every diff) for the tasks below. For each task I describe what I asked, what I checked myself, and what came out. Code0 could only run the test and build commands, so the manual testing against my real database and in the browser was done by me.

### Task 1: Planning the app
- **What I asked Code0:** to plan a MERN job application tracker in Planned mode.
- **What I verified or decided myself:** I chose express-validator, mongodb-memory-server for tests, and highlighting only Applied and Interview applications. I noticed database credentials had been typed into `.gitignore`, removed them, and rotated the Atlas password. Credentials now live only in `server/.env`, which is not tracked.
- **Outcome:** an approved plan with 4 phases and 8 tasks.

### Task 2: Building the backend (Phase 2)
- **What I asked Code0:** to run Phase 2 of the plan: Express server, MongoDB connection, the Application model, a CRUD API with validation, and tests.
- **What I verified or decided myself:** Code0 could not run `npm install` because of its permission limits, so I installed the packages myself and approved only test and build commands. I connected the app to my own Atlas cluster and tested the real API. A valid POST saved a document that I saw in Atlas, and a bad status returned a 400 with a clear message. I reviewed the generated files and ran the tests myself.
- **Outcome:** a working REST API (create, list with status and search filters, get, update, delete) with 15 passing tests at that point.

### Task 3: Building and restyling the React frontend (Phase 3)
- **What I asked Code0:** to build the React client (form, list, filter bar, stale highlight), then to restyle it into a professional, colour coded design with a custom delete dialog instead of the browser popup.
- **What I verified or decided myself:** I installed the client packages myself. I tested add, edit, delete, filter, search and persistence in the browser. I tested the stale rule by editing a date in Atlas so one application showed as orange. I chose the palette and fonts, asked for stale rows to replace their status colour, and asked for larger rows and smaller filter text. I caught a clipped date field and had it fixed. I tested the delete dialog with Cancel, Escape, clicking outside, and Delete.
- **Outcome:** a responsive two column UI with a top bar of colour coded count chips and a follow-up highlight.

### Task 4: Bug Hunter review and fixes
- **What I asked Code0:** to use the Bug Hunter agent to review the client and server code for real bugs, without changing any code, and to list each finding with the file, what goes wrong and how to reproduce it.
- **What I verified or decided myself:** it reported six findings. I had already noticed the first one myself: the Add form kept its old values after a save. I chose three to fix: the form not resetting after a successful add, the edit form staying open after deleting the row being edited, and dates shifting by a day in time zones behind UTC (I chose dd/mm/yyyy in UTC). I left three smaller findings and listed them under Known limitations. Code0 could only run the build and tests, so I tested each fix in the browser myself.
- **Outcome:** three bugs fixed in a small diff, build passing.

![Bug Hunter selected in Code0](docs/screenshots/08-code0-bug-hunter.png)

### Task 5: Security Reviewer audit and fixes
- **What I asked Code0:** to use the Security Reviewer agent to review the whole project for real security issues, with a severity and a minimal fix for each, without changing code or printing secrets.
- **What I verified or decided myself:** it reported five findings. I accepted "no authentication" as a known limitation for a small local project, and I had already rotated the Atlas password. I chose to fix the open CORS setting, the missing field length limits, and job links accepting `ftp://`. I reviewed the diff, ran the tests, checked CORS with `curl` using a fake origin (the server now answers only with `http://localhost:5173`), and tested an `ftp://` link in the app, which the server rejected.
- **Outcome:** three fixes plus six new tests, 21 of 21 passing. The remaining findings are documented under Known limitations.

![Security Reviewer findings](docs/screenshots/11-code0-security-findings.png)
