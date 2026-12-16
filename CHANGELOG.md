# Refactor — 1.2.0

- Remove framed section heading containers; retain the action next to each plain heading.
- Change the star to warm yellow in both the logo and favicon.
- Use a shared, session-aware navigation on every page. Home and Browse events leave the organiser session intact; signed-in users can return to organiser home and explicitly log out.
- Use lightweight text navigation with a clear active state.
- Add Lenis smooth wheel scrolling and GSAP page/section animations, with reduced-motion and touch-device support.
- Preserve the stable transparent scrollbar and remove the global loading screen.
- Test a fresh empty database, navigation across public/protected pages, explicit logout and reduced motion.

# Refactor — 1.1.0

## Interface

- Retained the original navy/blue colour palette, rounded card layout and page structure.
- Replaced the old logo and favicon with a simple star-and-card mark.
- Removed decorative eyebrow chips, uppercase promotional labels, emoji ornaments and redundant marketing copy.
- Changed event states to simple sentence-case labels with coloured status dots.
- Standardised padding, gaps, heading typography, button styles, focus indicators and responsive form layouts.
- Created reusable header, button, form field, page hero, statistic and event card components.
- Added accessible labels, validation descriptions, live feedback and pending submission states.
- Replaced decorative dashboard profile status with a count of booked tickets.
- Added loading, error and not-found pages.

## Backend

- Correctly populate event editing fields from the database.
- Validate event values consistently with Zod, including dates, quantities, prices and child age.
- Use isolated transactions for booking and stock-sensitive event editing.
- Prevent booking expired events, duplicate bookings and ticket stock reductions below sold quantities.
- Refresh availability after successful booking; distinguish open, sold-out and completed events.
- Add database indexes and constraints for new databases.

## Repository

- Remove obsolete Express/EJS files and unused original logo assets.
- Separate shared styles and component-specific CSS; bundle Inter locally.
- Repair the npm lockfile and add formatting, linting, type-checking and automated tests.
- Update setup and upgrade documentation; exclude secrets, local databases and generated files from delivery.
