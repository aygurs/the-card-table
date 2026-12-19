<div align="center">
  <img src="./public/media/tct-mark.svg" alt="The Card Table logo" width="88" />

  <h1>The Card Table</h1>

  <p><strong>A full-stack event platform for trading card communities.</strong></p>

  <p>Organise tournaments, manage ticket availability and discover local card game events.</p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-0f172a?style=flat-square&amp;logo=nextdotjs&amp;logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-0f172a?style=flat-square&amp;logo=react&amp;logoColor=61dafb" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-0f172a?style=flat-square&amp;logo=typescript&amp;logoColor=3178c6" alt="TypeScript" />
    <img src="https://img.shields.io/badge/SQLite-0f172a?style=flat-square&amp;logo=sqlite&amp;logoColor=93c5fd" alt="SQLite" />
    <img src="https://img.shields.io/badge/GSAP-0f172a?style=flat-square&amp;logo=gsap&amp;logoColor=fbbf24" alt="GSAP" />
  </p>

  <p>
    <a href="#features">Features</a> ·
    <a href="#under-the-hood">Under the hood</a> ·
    <a href="#getting-started">Getting started</a> ·
    <a href="#testing">Testing</a>
  </p>
</div>

---

## Overview

The Card Table brings event organisers and trading card players together in one place. Organisers can create events, manage ticket allocations and monitor bookings, while attendees can discover upcoming tournaments, trade nights and meetups without needing an account.

Originally built as a university full-stack project using Express and EJS, the application has since been rebuilt with Next.js and TypeScript. The refactor focused on improving the user experience, component architecture, accessibility and reliability of the booking system.

## Features

| Organisers | Attendees |
| :--- | :--- |
| Register and sign in to a protected dashboard | Browse upcoming published events |
| Create, edit, publish and delete events | View event information and ticket availability |
| Save unfinished events as drafts | Reserve tickets without creating an account |
| Configure ticket quantities and prices | Select multiple ticket categories |
| Set optional free-entry age limits for children | Receive immediate booking confirmation |
| Monitor ticket sales and remaining availability | See open, sold-out and completed event states |

The interface supports desktop and mobile layouts, keyboard navigation, session-aware menus and reduced-motion preferences. Public pages include canonical metadata, a sitemap, robots rules and a social preview image.

## Under the hood

### Booking integrity

A central challenge in the project is ensuring two people cannot reserve the same last available ticket.

The booking system uses an isolated libSQL write transaction to check availability, prevent duplicate bookings, update ticket stock and save the reservation as a single operation. If any database operation fails, the transaction is rolled back.

The server also prevents organisers from reducing ticket allocations below the number already reserved and rejects bookings for events that are no longer open.

### Authentication and validation

- Passwords are hashed with bcrypt.
- Organiser sessions use encrypted cookies via iron-session.
- Event management actions enforce ownership checks on the server.
- Zod validates event details, prices, ticket quantities and attendee information.
- Parameterised SQL queries and database constraints help protect data integrity.

### Frontend engineering

The UI uses reusable React components, CSS Modules and shared design tokens. GSAP and Lenis provide subtle page and scroll animations, with native scrolling retained for touch devices.

## Tech stack

| Layer | Technologies |
| :--- | :--- |
| Frontend | Next.js App Router, React, TypeScript |
| Styling | CSS Modules, CSS design tokens, Inter |
| Animation | GSAP, ScrollTrigger, Lenis |
| Backend | Next.js Server Actions, Node.js |
| Database | SQLite / Turso via libSQL, SQL |
| Authentication & validation | iron-session, bcryptjs, Zod |
| Testing | Vitest, Playwright |
| Code quality | ESLint, Prettier, TypeScript |

## Getting started

**Requirements:** Node.js 20.19 or later (Node.js 22 recommended) and npm.

From the project root:

### 1. Install dependencies

```bash
npm ci
```

### 2. Configure the environment

Copy `.env.local.example` to `.env.local`.

Generate a random session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value into `.env.local`:

```env
SESSION_SECRET=your_generated_secret
```

Keep this file private and never commit it to GitHub.

### 3. Initialise the database

```bash
npm run build-db
```

### 4. Start the development server

```bash
npm run dev
```

Visit [localhost:3000](http://localhost:3000), create an organiser account and publish your first event to try the booking flow.

<details>
<summary><strong>Using an existing database</strong></summary>

Back up your existing `database.db` and copy it into the project before initialising the database. The initialization script creates missing tables and indexes without dropping existing data. New table constraints are applied to newly created databases; existing legacy tables are not automatically rebuilt. If legacy duplicate bookings prevent the unique index from being created, reconcile them on a copy of the database first.

Never delete your original database to resolve a migration.

</details>

## Project structure

```text
the-card-table/
├── app/
│   ├── attendee/          # Public events and booking pages
│   └── organiser/         # Authentication and event management
├── components/            # Reusable UI, layouts and forms
├── lib/                   # Server actions, database and validation
├── styles/                # Shared design tokens and global styles
├── public/media/          # Logo and favicon
├── tests/                 # Integration and end-to-end tests
├── db_schema.sql          # Database schema and indexes
└── init-db.mjs            # Database initialisation
```

## Testing

The project uses Vitest for integration testing and Playwright for end-to-end user journeys.

| Integration tests | End-to-end tests |
| :--- | :--- |
| Invalid event and booking inputs | Account registration and login |
| Concurrent bookings for the last ticket | Event creation, editing and booking |
| Duplicate booking prevention | Session-aware navigation and logout |
| Expired events and ticket stock validation | Empty database and responsive layouts |
| Transaction rollback | Smooth scrolling and reduced motion |

Run the quality checks:

```bash
npm run lint
npm run typecheck
npm test
```

Run browser tests:

```bash
npx playwright install chromium
npm run test:e2e
```

Tests use isolated, temporary SQLite databases rather than your normal development database, even when Turso credentials are present in your local environment. Playwright also scans public pages with axe for WCAG 2.1 AA accessibility issues.

## Deployment

```bash
npm run build
npm start
```

### Vercel + Turso (public demo)

The same Next.js application runs locally or on Vercel. No separate API server is necessary.

```text
Browser → Next.js (Vercel) → @libsql/client → Turso
                         ↘ local SQLite during development
```

1. Create an empty database at [Turso](https://turso.tech/) and obtain its database URL and a database auth token.
2. On your computer, add the following to a private `.env.local` (keep your existing session secret):

   ```dotenv
   TURSO_DATABASE_URL=libsql://your-database.turso.io
   TURSO_AUTH_TOKEN=your-private-token
   ```

3. Run `npm run build-db` **once against the new database** to create the schema and indexes. It is safe to repeat, but it is not a data migration or a destructive reset. You can temporarily remove the Turso variables afterwards to resume local SQLite development.
4. Push the source to GitHub. Import the repository into [Vercel](https://vercel.com/) and select the Next.js preset. Use the default install and build commands. Do not run schema setup on every Vercel build.
5. In **Settings → Environment Variables**, set:

   | Variable | Value |
   | :--- | :--- |
   | `SESSION_SECRET` | A new random secret (at least 32 characters) |
   | `TURSO_DATABASE_URL` | Turso database URL |
   | `TURSO_AUTH_TOKEN` | Database auth token (server-only) |
   | `SITE_URL` | Your public HTTPS URL (optional; Vercel's production domain is the fallback) |
   | `NEXT_PUBLIC_DEMO_MODE` | `true` for a public portfolio demo |

6. Deploy and verify registration, login, event publishing and guest bookings. Add the URL to this README once confirmed.

Use a separate Turso database and secret for preview deployments, or disable previews until one is configured. Do not give preview builds write access to production data. On Vercel, missing Turso credentials fail explicitly rather than silently creating an ephemeral database.

The database layer uses the local file when both Turso values are omitted and the app is not deployed on Vercel. The `DATABASE_PATH` override remains available for local development. Local and remote databases are independent; existing local data is not automatically uploaded. Start with an empty demo database unless you intentionally migrate a sanitised backup.

The demo setting displays clear notices on the homepage, account registration and booking form. This is not a production ticketing service; never use it to collect real attendee details or take payments. Add persistent rate limiting, abuse moderation and data retention controls before a broader public launch.

The GitHub Actions workflow runs linting, type checking, integration tests, a production build and Playwright checks. Vercel handles deployment via Git integration; configure required status checks if you want to gate deployments.

### Self-hosting locally

Without Turso credentials, production mode still supports a persistent local SQLite file on a traditional Node.js host. Set a private session secret, initialise the database and serve over HTTPS.

---

<div align="center">
  <p>Developed by <strong>Aydin Gursoy</strong></p>
  <a href="https://github.com/aygurs">GitHub</a> · <a href="https://aydev.site">Portfolio</a>
</div>
