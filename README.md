<div align="center">
  <img src="./public/media/tct-mark.svg" alt="The Card Table logo" width="88" />

  <h1>The Card Table</h1>

  <p>A place to organise and discover trading card game events.</p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-111923?style=flat-square&amp;logo=nextdotjs&amp;logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-111923?style=flat-square&amp;logo=react&amp;logoColor=61dafb" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-111923?style=flat-square&amp;logo=typescript&amp;logoColor=3178c6" alt="TypeScript" />
    <img src="https://img.shields.io/badge/SQLite-111923?style=flat-square&amp;logo=sqlite&amp;logoColor=93c5fd" alt="SQLite" />
    <img src="https://img.shields.io/badge/Turso-111923?style=flat-square&amp;logo=turso&amp;logoColor=4ff8d2" alt="Turso" />
    <img src="https://img.shields.io/badge/GSAP-111923?style=flat-square&amp;logo=gsap&amp;logoColor=white" alt="GSAP" />
  </p>

  <p>
    <a href="https://the-card-table-rouge.vercel.app/">
      <img src="https://img.shields.io/badge/Explore%20the%20live%20demo-2452E8?style=for-the-badge&amp;logo=vercel&amp;logoColor=white" alt="Explore the live demo" />
    </a>
  </p>

  <p>
    <a href="#features">Features</a> ·
    <a href="#under-the-hood">Under the hood</a> ·
    <a href="#getting-started">Getting started</a> ·
    <a href="#testing">Testing</a>
  </p>
</div>

---

## About the project

The Card Table started out as a full-stack project for my Computer Science degree, originally built with Express, EJS and SQLite. I've since revisited it and rebuilt the application with Next.js and TypeScript.

The idea is quite simple. If you're running a Pokémon tournament, a Magic: The Gathering meetup or just a local trading card night, you should be able to organise the event and manage tickets without having to set up a website of your own. Players can browse events and reserve tickets without needing to create an account.

When I came back to this project, I wanted to improve more than just the way it looked. I also spent time making the code easier to maintain, improving accessibility, adding automated tests and making the booking system more reliable.

## Live demo

You can try it out at **[the-card-table-rouge.vercel.app](https://the-card-table-rouge.vercel.app/)**.

The demo runs on Vercel and uses a Turso database, so accounts, events and bookings can persist between visits. Feel free to create an organiser account, publish a fictional event and try booking a ticket from the attendee side.

Please use made-up details when exploring the demo. It isn't a real ticketing service and doesn't take payments.

## Features

### For organisers

- Create an account and sign in to your own dashboard.
- Create, edit, publish and delete events, or save them as drafts and publish straight from the dashboard.
- Set up different ticket types, prices and quantities.
- Set an optional age limit for free entry for children.
- Keep track of bookings and how many tickets are left.

### For players

- Browse upcoming published events and see which ones still have tickets available.
- Search by event name, description, organiser or location.
- View event details and choose from the available ticket types.
- Reserve tickets without creating an account.
- Get a booking confirmation straight away.

The UI works on both desktop and mobile, with keyboard navigation, visible focus styles, session-aware navigation and support for reduced motion. Public pages also have SEO metadata, a sitemap and a robots file.

## Under the hood

### What happens when two people book the last ticket?

This was an important part of getting the booking system right. Simply checking the number of tickets left isn't enough. Two people could see one ticket available at the same time and both try to book it.

The application uses a libSQL write transaction to check availability, prevent duplicate bookings, update ticket stock and save the reservation together. If something goes wrong, the transaction is rolled back so the database isn't left in an inconsistent state.

There are also server-side checks to stop bookings for closed events and prevent organisers from reducing ticket allocations below the number already reserved.

### Accounts and validation

Organiser accounts use bcrypt to hash passwords and iron-session to manage sessions through encrypted cookies. The server checks that an organiser owns an event before allowing them to change it. Event pages, search and the dashboard read the current organiser profile from the database, so changes to the profile apply to existing events too. The session only needs the organiser ID. The existing event organiser-name snapshot column remains for compatibility with earlier SQLite and Turso databases; event reads use the organiser profile instead, so no schema migration is needed.

Forms are validated on the server using Zod, and database queries are parameterised rather than built by concatenating user input.

### Frontend

The design takes inspiration from competitive trading card tournaments. I wanted it to feel like a place players would actually go to find events, so the homepage now leads with the game itself and shows real upcoming events.

The dark navy palette, blue buttons, typography, spacing and radii all come from shared CSS design tokens in `styles/tokens.css`. The UI uses reusable React components and CSS Modules. The site uses real photographs compressed to WebP. The directory uses a shared tabletop-game photograph for simplicity. GSAP, ScrollTrigger and Lenis handle the page and scroll animations, with native scrolling on touch devices and reduced-motion support.

### Database and hosting

I wanted the project to be easy to run locally without needing a cloud account, while still having a working public demo. Using `@libsql/client` means the same application can use a local SQLite file during development or connect to Turso when deployed on Vercel.

```text
Browser → Next.js → @libsql/client → SQLite (local)
                                   ↳ Turso (hosted)
```

There's no separate backend service to set up. The database access and server-side logic live within the Next.js application. Public search runs on the server using parameterised SQL and URL query parameters, so it's bookmarkable and doesn't require a separate search service. It only returns published upcoming events and works with the existing schema.

### Photography

Both photographs are by [2H Media](https://unsplash.com/@2hmedia), used under the [Unsplash License](https://unsplash.com/license).

- [Player holding trading cards](https://unsplash.com/photos/a-person-sitting-at-a-table-using-a-cell-phone--iRcQ2CrR2Q) — homepage and social preview.
- [Tabletop game in progress](https://unsplash.com/photos/two-people-playing-a-board-game-on-a-table-43AGGcjA5tA) — event list thumbnails.

## Tech stack

| Area | Tools |
| :--- | :--- |
| Frontend | Next.js (App Router), React, TypeScript |
| Styling | CSS Modules, CSS variables, Inter |
| Animation | GSAP, ScrollTrigger, Lenis |
| Backend | Next.js Server Actions, Node.js |
| Database | SQLite, Turso, @libsql/client |
| Authentication and validation | iron-session, bcryptjs, Zod |
| Testing | Vitest, Playwright, axe |
| Code quality | ESLint, Prettier, TypeScript |
| Hosting and CI | Vercel, GitHub Actions |

## Getting started

You don't need a Turso or Vercel account to run the project locally.

You'll need Node.js 20.19 or newer (I recommend Node.js 22) and npm.

### 1. Clone the project and install dependencies

```bash
git clone https://github.com/aygurs/the-card-table.git
cd the-card-table
npm ci
```

### 2. Set up your environment

Copy `.env.local.example` to `.env.local` and generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Add the result to your `.env.local` file:

```dotenv
SESSION_SECRET=your_generated_secret
```

For local development, that's all you need. Keep this file private and don't commit it to GitHub.

### 3. Create the database

```bash
npm run build-db
```

This sets up the tables and indexes in your local SQLite database.

### 4. Start the app

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000), create an organiser account and publish your first event.

<details>
<summary>Already have a local database?</summary>

Back up your existing `database.db` before initialising it. The setup script creates missing tables and indexes without dropping your data, but it doesn't rebuild older tables to apply new constraints. If an existing duplicate booking causes a unique index to fail, fix the duplicates on a copy of the database first. Keep the original backup.

</details>

## Project structure

```text
the-card-table/
├── app/
│   ├── attendee/          # Public events and booking pages
│   └── organiser/         # Accounts and event management
├── components/            # Shared UI and forms
├── lib/                   # Server actions, database and validation
├── styles/                # Global styles and design variables
├── public/media/          # Logo and other branding
├── tests/                 # Integration and browser tests
├── db_schema.sql          # Database tables and indexes
└── init-db.mjs            # Database setup script
```

## Testing

I've added tests for the parts of the app where a bug is most likely to cause problems, particularly around bookings, authentication and ticket availability.

Vitest covers the server and database logic, while Playwright goes through the app in a browser in much the same way a user would.

| Integration tests | Browser tests |
| :--- | :--- |
| Invalid event and booking details | Registration and login |
| Two users booking the last ticket | Creating and editing events |
| Duplicate bookings | Attendee bookings |
| Closed events, ticket stock and owner-only changes | Navigation, profile updates and logout |
| Transaction rollback, profile queries and public event search | Search, private drafts, deletion, responsive layouts and reduced motion |

To run the lint, TypeScript and integration checks:

```bash
npm run lint
npm run typecheck
npm test
```

To run the browser tests:

```bash
npx playwright install chromium
npm run test:e2e
```

The tests use their own temporary SQLite databases, even if you've configured Turso locally, so they don't modify your normal database. Playwright also uses axe to check public pages for common accessibility issues against WCAG 2.1 AA.

GitHub Actions runs the quality checks, integration tests, production build and browser tests automatically.

## Deployment

### Running a production build locally

```bash
npm run build
npm start
```

### Hosting on Vercel with Turso

This is how the live demo is hosted. If you want to deploy your own version, you can use the same setup.

1. Create an empty database on [Turso](https://turso.tech/) and generate a database auth token with read and write access.
2. Add the database credentials to your private local `.env.local`:

   ```dotenv
   TURSO_DATABASE_URL=libsql://your-database.turso.io
   TURSO_AUTH_TOKEN=your-private-token
   ```

3. Run `npm run build-db` to set up the remote database. You only need to initialise it once for the current schema, not on every deployment. This creates tables and indexes; it doesn't migrate existing local data.
4. Push the project to GitHub and import the repository into [Vercel](https://vercel.com/). Select Next.js and leave the default build and install commands.
5. Add the following environment variables in Vercel's project settings:

   | Variable | What to set |
   | :--- | :--- |
   | `SESSION_SECRET` | A random secret of at least 32 characters |
   | `TURSO_DATABASE_URL` | Your Turso database URL |
   | `TURSO_AUTH_TOKEN` | Your private Turso database token |
   | `SITE_URL` | Your public HTTPS URL (optional; Vercel's production domain is the fallback) |
   | `NEXT_PUBLIC_DEMO_MODE` | `true` if you're hosting a portfolio demo |

6. Deploy and test registration, login, event creation and booking.

Once Vercel is connected to GitHub, pushes to the production branch (`main`) trigger new deployments automatically. GitHub Actions runs the CI checks separately; configure deployment checks if you want successful tests to be a requirement for deployment.

A few things worth knowing:

- Removing both Turso variables locally switches the app back to SQLite. You can also set `DATABASE_PATH` to use a different local database file.
- Local and remote data are independent. The app won't automatically upload your local database to Turso.
- On Vercel, missing Turso credentials cause an explicit error instead of falling back to a temporary database.
- If you use preview deployments, give them a separate database and session secret rather than letting them write to production data.

You can also self-host the application on a traditional Node.js server with a persistent SQLite file, a private session secret and HTTPS.

### A note on the demo

This project is intended as a portfolio demonstration rather than a production ticketing platform. Demo mode displays notices so visitors know to use fictional details. Before opening it up for real events, I'd add persistent rate limiting, moderation and data retention controls.

## License

No licence file is currently included in the project.
