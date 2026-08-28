# Notification System

A small full-stack app for the Engineering Intern assignment: create
notification rules, trigger a sample event, and see the notifications a
matching rule would have sent (no real emails are sent - notifications are
just shown in the app).

- **Backend:** Node.js + Express + TypeScript, REST API, in-memory storage
- **Frontend:** Angular 20 (standalone components, signals)

## Folder structure

```
notification-system/
├── backend/
│   ├── src/
│   │   ├── models/            # TypeScript interfaces (Rule, Notification, ...)
│   │   ├── data/
│   │   │   ├── store.ts       # in-memory "database"
│   │   │   └── seed.ts        # preloads the example rule from the brief
│   │   ├── services/          # business logic (condition evaluation, CRUD)
│   │   ├── controllers/       # request/response handling
│   │   ├── routes/            # Express routers, one per resource
│   │   ├── utils/
│   │   │   └── validate-rule.ts
│   │   ├── app.ts             # builds the Express app (exported for tests)
│   │   └── server.ts          # actual entrypoint - calls app.listen()
│   ├── tests/                 # Jest + Supertest unit & integration tests
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── models/            # frontend-side mirrors of the API types
│   │   │   │   ├── services/          # RuleService, NotificationService, EventService
│   │   │   │   └── api-base-url.ts    # single place holding the API URL
│   │   │   ├── features/
│   │   │   │   ├── rules/
│   │   │   │   │   ├── rule-form/     # create/edit form (reactive forms + validation)
│   │   │   │   │   └── rule-list/     # table: view / edit / delete / enable-disable
│   │   │   │   ├── events/
│   │   │   │   │   └── event-trigger/ # form to trigger a sample event
│   │   │   │   └── notifications/
│   │   │   │       └── notification-list/  # feed of generated notifications
│   │   │   ├── app.component.ts       # composes everything, owns "which rule is being edited"
│   │   │   ├── app.config.ts          # providers (HttpClient, zone change detection)
│   │   ├── main.ts
│   │   └── styles.scss                # design tokens (colors, spacing) + shared classes
│   ├── angular.json
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

## Prerequisites

- Node.js 20+ (Node 22 recommended)
- npm 10+

## Setup & run

Open two terminals - one for the backend, one for the frontend.

**1. Backend (http://localhost:3000)**

```bash
cd backend
npm install
npm run dev
```

`npm run dev` uses `ts-node` + `nodemon` so it restarts on file changes. To
run it the "production" way instead:

```bash
npm run build   # compiles TypeScript -> dist/
npm start       # runs the compiled JS
```

On startup the backend seeds one example rule (the exact one from the
assignment brief: "Low Inventory Alert", `inventory < 100`,
`operations@company.com`) so the app isn't empty on first load.

**2. Frontend (http://localhost:4200)**

```bash
cd frontend
npm install
npm start        # runs `ng serve`
```

Then open http://localhost:4200. The frontend calls the API at
`http://localhost:3000/api` (see `frontend/src/app/core/api-base-url.ts` if
you need to point it somewhere else).

## Trying it out

1. The list already has "Low Inventory Alert" (`inventory < 100`).
2. Go to "Trigger a sample event", enter field `inventory` and value `75`,
   click **Trigger event**. You should see "1 rule(s) matched..." and a new
   card appear in the Notifications feed.
3. Try value `150` instead - nothing matches, so no notification is created.
4. Create your own rule (e.g. `temperature > 80`), disable/enable it, edit
   it, or delete it, then trigger a matching event to see it fire.

## Running the tests

**Backend** (Jest + Supertest - covers rule condition evaluation for every
operator, CRUD, and the full create-rule → trigger-event → notification
flow through the actual HTTP layer):

```bash
cd backend
npm test
```

**Frontend** (Jasmine/Karma - covers the services against a mocked
HttpClient, and the components' behavior: form validation, edit-mode
pre-fill, delete confirmation, toggling, event triggering):

```bash
cd frontend
npm test
```

This opens Chrome to run the tests, so it needs Chrome/Chromium installed
locally (the default for `ng test`).

## API reference

| Method | Path                          | Description                          |
|--------|-------------------------------|---------------------------------------|
| GET    | `/api/rules`                  | List all rules                        |
| GET    | `/api/rules/:id`               | Get one rule                          |
| POST   | `/api/rules`                  | Create a rule                         |
| PUT    | `/api/rules/:id`               | Update a rule                         |
| DELETE | `/api/rules/:id`               | Delete a rule                         |
| PATCH  | `/api/rules/:id/toggle`        | Flip a rule's enabled/disabled state  |
| POST   | `/api/events/trigger`          | Send `{ field, value }`, get back which rules matched + notifications created |
| GET    | `/api/notifications`           | List all generated notifications      |
| DELETE | `/api/notifications`           | Clear all notifications               |

A rule looks like:

```json
{
  "id": "uuid",
  "name": "Low Inventory Alert",
  "field": "inventory",
  "operator": "<",
  "threshold": 100,
  "recipient": "operations@company.com",
  "message": "Inventory is running low.",
  "enabled": true,
  "createdAt": "2026-08-27T10:00:00.000Z",
  "updatedAt": "2026-08-27T10:00:00.000Z"
}
```

Supported operators: `<`, `<=`, `>`, `>=`, `==`, `!=`.

## Approach

**Data model.** A rule is a condition on a named `field` (e.g. `inventory`)
against a numeric `threshold`, using one of six comparison operators. This
generalizes the "Inventory < 100" example to any numeric metric (temperature,
queue size, error count, ...) without hard-coding "inventory" anywhere in the
logic.

**Backend.** Plain layered Express app: routes → controllers → services →
an in-memory store. Everything is written against TypeScript interfaces
shared between layers (`Rule`, `Notification`, `EventPayload`), so a wrong
field name is a compile error, not a runtime surprise. `app.ts` builds the
Express app but doesn't call `.listen()` - `server.ts` does that - so the
integration tests can import the app and hit it with `supertest` directly,
with no real port bound.

Triggering an event (`POST /api/events/trigger`) is just: find every
*enabled* rule whose `field` matches the event and whose condition
evaluates to true against the event's value, then create one notification
per match. That list is exactly what "matched" and gets stored so it shows
up in `GET /api/notifications`.

**Frontend.** Standalone Angular components (no NgModules) with one
component per concern: `rule-form` (create/edit), `rule-list` (view/edit/
delete/toggle), `event-trigger`, `notification-list`. State lives in
services (`RuleService`, `NotificationService`, `EventService`) as Angular
signals rather than in the components, so e.g. `AppComponent` doesn't need
to manually pass rules down or refetch after every action - a component
just injects the service it needs and reads its signal. The only cross-
component coordination `AppComponent` does own is "which rule is currently
being edited," since both `rule-list` (source of the edit click) and
`rule-form` (destination) need to agree on it.

Forms use Angular's `ReactiveFormsModule` with real validators (required
field, minimum length, `Validators.email`) and inline error messages that
appear once a field has been touched, rather than on every keystroke.

**Testing.** Backend tests are split into unit tests (`rule.service.test.ts`
- the condition-evaluation logic for every operator, in isolation) and
integration tests (`api.test.ts` - hitting the real Express routes with
supertest, including the full "create rule → trigger event → see
notification" path). Frontend tests mock `HttpClient` with Angular's
`HttpTestingController` so services and components are tested without a
real backend running.

**What's deliberately simple.** No database (in-memory store, as the brief
doesn't ask for persistence) and no real email sending (the brief says this
isn't required - notifications are just displayed in the UI). If this were
going further, the natural next steps would be a real datastore, auth,
and an actual email/queue integration behind the same `notificationService`
interface.
