# The Card Table

A full-stack event management platform for trading card communities. Organisers can create and publish events, manage ticket categories and inspect bookings. Attendees can browse upcoming events and reserve tickets without creating an account.

## Tech stack

- Next.js (App Router), React and TypeScript
- CSS Modules and shared CSS design tokens
- GSAP and Lenis for subtle motion and smooth desktop scrolling
- SQLite using the `sqlite` and `sqlite3` packages
- iron-session, bcryptjs and Zod
- Vitest, Playwright, ESLint and Prettier

## Run locally

Use Node.js 20.19 or later (Node.js 22 LTS recommended).

1. Install dependencies:

   ```sh
   npm ci
   ```

2. Copy `.env.local.example` to `.env.local`. Generate a private random session secret using:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Set `SESSION_SECRET` to that value. Do not commit the secret.

3. Initialise the SQLite database:

   ```sh
   npm run build-db
   ```

4. Start the development server:

   ```sh
   npm run dev
   ```

Open http://localhost:3000, create an organiser account and publish an event to try the attendee booking flow.

For a production build, run `npm run build` followed by `npm start`. Production session cookies require HTTPS outside localhost. SQLite needs a persistent writable filesystem; the app is not designed for an ephemeral serverless database file.

### Upgrading from the original project

The archive intentionally excludes your original `database.db`, `.env.local`, Git repository and generated files. The original archive is unchanged.

If you want to keep your existing accounts/events, back up your original database and copy a **copy** of it into this project before running `npm run build-db`. The script uses `CREATE TABLE IF NOT EXISTS` and creates indexes without dropping data. New table constraints apply to newly created databases; existing legacy tables are not rebuilt automatically. If duplicate legacy bookings prevent the unique index from being created, inspect and reconcile the duplicates before proceeding. Never delete your original database to resolve the migration.

## Structure

```text
app/                  Next.js routes and layouts
  attendee/           Public event listing and booking
  organiser/          Authentication and organiser dashboard
components/           Shared headers, cards and forms
  ui/                 Buttons, fields, feedback and page heroes
lib/                  Database, session, server actions, validation and types
styles/               Design tokens and shared layout styles
public/media/         Original visual assets
tests/                Vitest integration and Playwright journey tests
db_schema.sql         Database schema and indexes
init-db.mjs            Database initialisation
```

Component-specific styles live alongside their components. The shared style files contain cross-page layout and surface rules, rather than individual page overrides.

## Quality checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

The Vitest tests use a temporary database and cover validation, concurrent bookings, duplicate bookings, expired events, ticket stock and transaction rollback.

To run the Chromium end-to-end tests:

```sh
npx playwright install chromium
npm run test:e2e
```

Playwright starts its own development server on port 3100 and uses a fresh temporary SQLite database. Your normal development database is not touched.

## Notes

- Ticket prices are displayed in GBP; this project reserves tickets rather than processing payments.
- Events are considered completed after their event date, using the Europe/London calendar date.
- Free child tickets use an inclusive maximum age from 0 to 17.
- Event creation and editing validate inputs on the server. Booking and stock updates share an isolated SQLite transaction.
- The site is a portfolio/demo application; production deployment would additionally need rate limiting, a cancellation/refund workflow, privacy and retention rules, and operational monitoring.

## Author

Created by Aydin Gursoy.
