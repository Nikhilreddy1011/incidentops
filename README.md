# IncidentOps — Incident Tracker for Cloud & DevOps Teams

A full-stack MERN application for logging, tracking and resolving production incidents, with a timeline of every update and a dashboard of overall system health.

## 1. Project Description

### Problem
When a cloud service fails (a payment API goes down, a server runs out of disk, a website slows to a crawl), engineering teams scramble to respond. Updates get scattered across Slack messages, emails and private chats. Nobody has a single view of what broke, how severe it is, who is fixing it, what has been done, or how long it took to resolve. This leads to duplicated effort, slower fixes and no record to learn from afterwards.

### Solution
IncidentOps gives every incident one central record. Teams can log an incident with its affected service, severity (P1–P4) and owner; track it through **Open → Investigating → Resolved**; and add timestamped updates to build a complete timeline. A dashboard summarises system health: open incidents by severity and average resolution time.

**Target users:** DevOps engineers, cloud support teams and on-call engineers.

## 2. Features

- **Create, view, edit and delete incidents** with title, service, severity, owner and description
- **Severity levels** P1 – Critical, P2 – High, P3 – Medium, P4 – Low, with colour-coded badges
- **Status workflow** (Open → Investigating → Resolved)
  - every status change is automatically recorded in the timeline
  - `resolvedAt` is set when an incident is resolved and cleared if it is reopened
- **Incident timeline**: add free-text updates; newest first, with local timestamps
- **Filtering and search**: by status, severity and service, plus case-insensitive title search (debounced)
- **Dashboard**: total incidents, counts by status, open incidents by severity, and average resolution time, computed in a single MongoDB `$facet` aggregation
- **Validation and error handling**
  - client-side validation that mirrors the backend limits
  - server-side validation with `express-validator` and Mongoose
  - consistent JSON error responses (400 / 404 / 500)
  - JSON 404 for unknown routes
- **Security hardening**
  - user search input is regex-escaped
  - create/update only accept whitelisted fields, so `resolvedAt` and `updates` can't be injected
  - 500 errors never leak internal details

## 3. Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, plain CSS |
| Backend | Node.js, Express.js, express-validator |
| Database | MongoDB Atlas, Mongoose |
| Testing | Node.js built-in test runner (`node:test`), Supertest, mongodb-memory-server |
| Tooling | ESLint, nodemon, Thunder Client, Git/GitHub |
| AI tool | Code0 VS Code extension |

## 4. Application Architecture

```
React (Vite) — http://localhost:5173
   │  Axios (VITE_API_URL)
   ▼
Express API on Node — http://localhost:5000
   │  routes → validation middleware → controllers → error handler
   ▼
MongoDB Atlas (via Mongoose)
```

### Project structure
```
incidentops/
├── client/                     # React frontend
│   └── src/
│       ├── api/incidents.js    # Axios API client
│       ├── components/         # IncidentForm, IncidentFilters, SeverityBadge, Timeline
│       ├── constants/          # Shared severity options
│       ├── hooks/              # useDebounce
│       ├── pages/              # Dashboard, IncidentList, IncidentDetail, IncidentFormPage
│       └── utils/              # validateIncident, formatMinutes
├── server/                     # Express backend
│   ├── src/
│   │   ├── config/db.js        # MongoDB connection
│   │   ├── models/Incident.js  # Mongoose schema with embedded timeline
│   │   ├── controllers/        # Request handlers
│   │   ├── routes/             # /api/incidents routes
│   │   ├── middleware/         # Validation + central error handler
│   │   ├── app.js              # Express app (exported for tests)
│   │   └── server.js           # Connects to DB and starts the server
│   └── tests/incidents.test.js # API integration tests
├── docs/screenshots/
└── CODE0_LOG.md                # Detailed Code0 usage log
```

### Key design decisions
- **Embedded timeline.** Updates are stored inside each incident document, because they always belong to one incident and are read together with it. This gives one query and no joins.
- **`app.js` separate from `server.js`.** Tests import the Express app without starting a server or connecting to the real database.
- **Compound index on `status` + `severity`.** It speeds up the most common list filters.
- **`/stats` route registered before `/:id`.** Otherwise "stats" would be treated as an incident id.

### API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/incidents` | List incidents (`?status=`, `?severity=`, `?service=`, `?search=`) |
| GET | `/api/incidents/stats` | Dashboard statistics |
| GET | `/api/incidents/:id` | Get one incident with its timeline |
| POST | `/api/incidents` | Create an incident |
| PUT | `/api/incidents/:id` | Update fields or status |
| DELETE | `/api/incidents/:id` | Delete an incident |
| POST | `/api/incidents/:id/updates` | Add a timeline update |

## 5. Setup and Installation

**Prerequisites:** Node.js (LTS), Git, and a MongoDB Atlas account (the free M0 cluster is enough).

```bash
git clone https://github.com/Nikhilreddy1011/incidentops.git
cd incidentops

# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### Environment variables

**`server/.env`**: copy from `server/.env.example`
```
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/incidentops?retryWrites=true&w=majority
PORT=5000
```

**`client/.env`** (optional): copy from `client/.env.example`
```
VITE_API_URL=http://localhost:5000/api
```

In MongoDB Atlas, make sure your database user exists and your IP address is allowed under **Network Access**.

## 6. Running the Application

Open two terminals.

```bash
# Terminal 1 — backend
cd server
npm run dev        # http://localhost:5000
```

```bash
# Terminal 2 — frontend
cd client
npm run dev        # http://localhost:5173
```

Open **http://localhost:5173** in your browser.

### Running tests and lint
```bash
cd server
npm test           # 13 API integration tests (in-memory MongoDB, no Atlas needed)

cd ../client
npm run lint       # ESLint
```
The first `npm test` run downloads a MongoDB binary for the in-memory server, which can take a few minutes. Later runs take a few seconds.

## 7. Screenshots and Demo

**Demo video:** _[add link here]_

| Dashboard | Incident list |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Incident list](docs/screenshots/incident-list.png) |

| Form validation | Incident detail and timeline |
|---|---|
| ![Form validation](docs/screenshots/form-validation.png) | ![Incident detail](docs/screenshots/incident-detail.png) |

**Automated tests passing:**

![Tests passing](docs/screenshots/tests-passing.png)

## 8. AI Development Experience — Using Code0

I used the **Code0 VS Code extension** throughout development as a planning and coding assistant. My workflow was:

1. **Write a specific prompt** describing the exact behaviour, constraints and file locations.
2. **Review Code0's plan before approving.** Code0 shows a plan and waits for approval before editing files. I read each plan and asked for changes when something was missing.
3. **Review the generated code line by line**, then test it myself in Thunder Client, the browser and the automated tests.
4. **Fix or improve** anything that was wrong, either by hand or with a follow-up Code0 prompt.

What worked well:
- Code0 broke large features into small, reviewable tasks.
- It explained its reasoning.
- Its systematic debugging isolated a difficult test-environment issue.

What I had to watch:
- Generated code sometimes worked but had gaps: unescaped regex input, accepting any request field, and leaking error details.
- Code0 created its own Git branches and commit messages, so I moved its changes onto `main` myself.
- Its plan checks ran from the wrong folder and reported false failures.

I also used an additional AI assistant for code review, and confirmed each issue it raised myself before fixing it.

The full log of every Code0 task is in **[CODE0_LOG.md](CODE0_LOG.md)**.

## 9. Specific Tasks Where I Used Code0

1. **Data model.** Generated the Mongoose `Incident` schema with an embedded timeline. I added custom validation messages, trimming, length limits and a compound index on `status` + `severity`.

2. **CRUD API and hardening.** Generated the controller, routes, `express-validator` middleware and central error handler. After reviewing it, I had Code0 fix four issues:
   - escape regex input in search
   - whitelist writable fields
   - hide internal error messages on 500s
   - add a JSON 404 route

   Verified in Thunder Client: `?search=(` no longer crashes, and an injected `resolvedAt` is ignored.

3. **Dashboard aggregation.** Generated a single `$facet` pipeline for all dashboard statistics. I rounded the average resolution time and verified the counts against real data.

4. **React frontend.** Built the API client, routing, dashboard, filters, create/edit form, detail page and timeline in reviewed phases.
   - I caught a gap in the plan before approval: malformed ids return 400, not 404.
   - I fixed a navbar highlighting bug.
   - I added descriptive severity labels in a shared constants file.

5. **Automated tests and debugging.** Generated 13 integration tests. Every test initially failed with `Missing required sub-document 'driver'`.
   - I first tested a MongoDB version-mismatch theory by pinning the in-memory server version, which ruled it out.
   - Code0 then showed the same connection worked in plain Node but failed under Jest 30 on Node 24.
   - I chose to switch to Node's built-in test runner instead of downgrading a production dependency.
   - Result: 13 tests passing, with no change to production dependencies.

## Testing

- **Automated:** 13 API integration tests (`server/tests/incidents.test.js`) using `node:test`, Supertest and an in-memory MongoDB. They cover:
  - create, plus validation errors
  - field whitelisting
  - filters and regex-safe search
  - 400 vs 404 ids
  - status changes with timeline entries
  - adding updates
  - delete
  - stats aggregation
  - unknown routes
- **Manual:** every endpoint tested in Thunder Client, and the full UI flow tested in the browser (create, view, status change, add update, edit, delete, not-found pages, filters).
- **Lint:** ESLint passes on the frontend.

## Known Limitations

- No authentication or user roles; anyone with access to the app can edit or delete incidents.
- No pagination on the incident list.
- The frontend has no automated tests; it was tested manually.
- `npm audit` reports moderate warnings in development-only dependencies; they are not used in production.
- CORS is open to all origins, which is suitable for local development only.
- Not deployed; runs locally.

## Future Enhancements

- **Microsoft Teams / Slack notifications** when a P1 incident is created or changes status, so the tracker works alongside the chat tools teams already use
- Authentication and role-based access (JWT + RBAC)
- Pagination and sorting on the incident list
- Real-time updates (WebSockets) for teams working on the same incident
- Post-incident review notes and root-cause fields
- Deployment (Render + Vercel + Atlas) with CI running the test suite