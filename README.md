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

The interface supports desktop and mobile layouts, keyboard navigation, session-aware menus and reduced-motion preferences.

## Under the hood

### Booking integrity

A central challenge in the project is ensuring two people cannot reserve the same last available ticket.

The booking system uses an isolated SQLite transaction to check availability, prevent duplicate bookings, update ticket stock and save the reservation as a single operation. If any database operation fails, the transaction is rolled back.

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
| Database | SQLite, SQL |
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

Tests use isolated, temporary SQLite databases rather than your normal development database.

## Deployment

```bash
npm run build
npm start
```

The application requires a persistent, writable filesystem for SQLite, a private session secret and HTTPS for production session cookies outside localhost. It is not designed to store its database on an ephemeral serverless filesystem.s

---

<div align="center">
  <p>Developed by <strong>Aydin Gursoy</strong></p>
  <a href="https://github.com/aygurs">GitHub</a> · <a href="https://aydev.site">Portfolio</a>
</div>
