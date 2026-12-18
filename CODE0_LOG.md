# Code0 Usage Log

This log records how I used the Code0 VS Code extension during development: what I asked, what it produced, what I changed or verified myself, and the outcome.

### Task 1: Incident data model
- **Asked Code0:** Generate a Mongoose schema for incidents with severity/status enums and an embedded updates timeline
- **It produced:** A working schema with a nested updateSchema, enums and timestamps
- **I changed / verified:** Added custom validation messages, trimmed all text fields, added a maxlength on update messages, and added a compound index on status + severity for filtering. Verified Date.now is passed as a function reference.
- **Outcome:** Final Incident model in server/src/models/Incident.js

### Task 2: Incident CRUD API
- **Asked Code0:** Generate an Express controller, routes, express-validator middleware and a central error handler for the Incident model
- **It produced:** 6 endpoints (list with filters/search, get, create, update, delete, add timeline update), validation middleware and an error handler, registered in app.js. Code0 planned the work in 3 tasks and asked for approval before editing.
- **I changed / verified:** Reviewed the plan before approving. Code0 committed to its own branch, so I squash-merged the changes onto main as a single commit. Checked that the error handler is registered after the routes and has 4 parameters.
- **Outcome:** Working REST API under /api/incidents

### Task 3: Debugging & hardening the API
- **Asked Code0:** Fix four issues in the generated API — escape regex input in search, whitelist writable fields in create/update, hide internal error details on 500s, and add a JSON 404 handler for unknown routes
- **How I found the issues:** Code review of the generated controller and error handler (using an additional AI reviewer), then confirmed each issue myself
- **I verified (Thunder Client):** `GET /api/incidents?search=(` returns 200 with an empty list instead of crashing; sending `resolvedAt: "2020-01-01"` in a create request was ignored (resolvedAt was only set when the status changed to Resolved); `GET /api/xyz` returns a JSON 404 "Route not found"; invalid ids return 400 and missing incidents return 404
- **Outcome:** Safer, more predictable API with consistent JSON error responses

### Task 4: Dashboard statistics with MongoDB aggregation
- **Asked Code0:** Add GET /api/incidents/stats returning totals, counts by status, open incidents by severity and average resolution time
- **It produced:** A single $facet aggregation pipeline running four sub-pipelines in one query, with zero defaults for missing groups, and registered the route before /:id
- **I changed / verified:** Rounded the average resolution time to whole minutes; verified the counts in Thunder Client against the incidents I created; confirmed /stats isn't matched as an id
- **Outcome:** One efficient endpoint powering the dashboard

### Task 5: React frontend — routing, API client, dashboard and incident list
- **Asked Code0:** Build the API client, routing with a navbar, a dashboard with stat cards, the incident list with filters, and severity badges
- **It produced:** A 6-task plan, which I approved. Code0's lint check flagged issues, so it didn't commit; I reviewed the changes myself and moved them onto main.
- **I verified (browser):** Dashboard stats match the /stats API response; the incident list loads with severity badges and local-time dates; placeholder pages route correctly
- **Bug found during testing:** On /incidents/new, both "Incidents" and "New Incident" were highlighted (pointed out during review of my screenshots), because NavLink matches by URL prefix
- **Fix (manual):** Added the `end` prop to the Incidents NavLink for exact matching, the same approach Code0 had used for the Dashboard link
- **Outcome:** Working dashboard and incident list connected to the backend

### Task 6: Frontend — create/edit form, incident detail and timeline
- **Asked Code0:** Build a shared create/edit form with validation, an incident detail page with status changes, edit/delete, and a timeline with add-update
- **Plan review:** Before approving, a review of the plan (pointed out by an additional AI reviewer) showed it only treated 404 as "not found", while my backend returns 400 for malformed ids. I confirmed this against my error handler and asked Code0 to handle both; it updated the plan.
- **I changed:** Added descriptive severity labels (P1 – Critical … P4 – Low) in a shared constants file used by both the form and the filters; the values sent to the API stay P1–P4
- **I verified (browser):** Validation errors on empty submit; create → detail redirect; status changes add timeline entries and set resolvedAt; edit, delete with confirmation; /incidents/doesnotexist shows "Incident not found"
- **Outcome:** Complete incident workflow in the UI

### Task 7: Automated API tests (Jest + Supertest + mongodb-memory-server)
- **Asked Code0:** Write integration tests for all API endpoints using an in-memory MongoDB, so tests never touch the real Atlas database
- **It produced:** 13 tests covering create, validation errors, field whitelisting, filters, regex-safe search, 400 vs 404 ids, status changes with timeline entries, add update, delete, stats aggregation and the 404 route
- **Debugging:** The first run failed because mongodb-memory-server downloads a MongoDB binary on its first use (~2.5 min), exceeding the 30s setup timeout. The setup timeout was raised to 3 minutes; later runs use the cached binary.
- **I verified:** Ran `npm test` myself; all 13 tests pass. Read through the stats test to confirm the expected numbers (a 90-minute resolution gives avgResolutionMinutes 90).
- **Outcome:** Automated regression tests for the whole backend

### Task 8: UI polish — status badges
- **Asked Code0:** Add a StatusBadge component (Open = red, Investigating = amber, Resolved = green), reusing the SeverityBadge pattern
- **I changed / verified:** Also renamed the browser tab title from the Vite default "client" to "IncidentOps"; checked the badges in the list and detail pages and that the colour updates when the status changes; lint passes
- **Outcome:** The incident list is easier to scan at a glance