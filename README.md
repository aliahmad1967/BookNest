# BookNest — بوك نِست

An Arabic-first, local-only reading manager. BookNest keeps your library, reading
progress, goals, reviews, and lists in a single place, on your own machine.

> **Status:** Phase 08 — manual book entry, full 15-category taxonomy, and
> per-book cover uploads. Every screen reads and writes real SQLite data for the
> signed-in reader, and the whole app runs on this device.

## Stack

| Layer      | Choice                                                 |
| ---------- | ------------------------------------------------------ |
| Framework  | Next.js 16 (App Router, Turbopack)                     |
| Language   | TypeScript 5.9 (strict)                                |
| Styling    | Tailwind CSS 4, shadcn/ui, custom BookNest tokens      |
| i18n / RTL | next-intl 4, `ar` (default, RTL) and `en` (LTR)        |
| Fonts      | IBM Plex Sans Arabic + Cairo, self-hosted in `public/` |
| Theming    | Custom provider (light / dark / system, no flash)      |
| Database   | SQLite via Prisma 6 (schema, migrations, local seed)   |
| Testing    | Vitest + Testing Library, Playwright                   |

No cloud services, no paid APIs, no telemetry.

## Requirements

- Node.js **20.9+** (Node 22 LTS recommended; Node 25 is used in development)
- npm 10+

## Getting started

```bash
npm install
Copy-Item .env.example .env   # macOS/Linux: cp .env.example .env
npm run db:deploy             # apply the committed migrations
npm run db:seed               # demo account + demo catalogue
npm run dev
```

`db:deploy` applies the existing migrations without creating new ones. Use
`npm run db:migrate` while changing `prisma/schema.prisma`.

Open <http://localhost:3000> — you are redirected to `/ar/sign-in`, the Arabic
sign-in experience. English lives at `/en/sign-in`. You can create a local
account or use the seeded demo reader.

### Demo account

The seed creates one clearly-labelled demo reader:

```text
demo@booknest.app
BookNest!2026
```

The sign-in screen offers a one-click fill for these credentials. Its books,
sessions, goals, and library entries are sample data (`isDemo` on the user),
never mixed with a real reader's library. The credentials are local-only; change
them in `src/config/demo.ts`.

### Library and reading flow

- **Discover** searches the local catalogue by title, author, and ISBN, with
  category and language filters and sorting by recency, title, author, or length.
  Readers can also add a missing book manually (stored locally in SQLite) and
  upload a local cover image for any book.
- **My library** keeps four shelves — want to read, reading, completed, and set
  aside — with counts, search, sorting, favourites, and removal.
- **Reading tracker** updates the current page and logs dated sessions with
  optional minutes and notes. Logging more pages than remain is rejected.
- **Annual goals** track completed books for the current year and keep past
  years as an archive.
- The **dashboard** derives every figure from this reader's rows: shelf counts,
  books finished this year, current reads, recently added and recently finished
  books, a monthly activity chart, progress towards the annual goal, and a quick
  action to add a book.
- **Reading analytics** add lifetime and this-year pages, minutes, session
  counts, reading days, session averages, current and longest streaks, a best
  month, and the genres that appear most in the reader's finished and in-progress
  books.
- **Reviews** give each book one 1–5 star rating, an optional title, and a body;
  they can be edited or deleted from the book page or the reviews index.
- **Reading lists** are custom, ordered collections of catalogue books with
  optional notes, reordering, and per-reader names.
- The **profile** edits the display name, bio, and local avatar, changes the
  password while keeping the current session signed in, and summarises reading
  statistics, favourite genres, completed books, the annual goal, and the
  active formatting preferences.
- **Settings** chooses the appearance, interface language, preferred calendar
  (Gregorian or Hijri), and numeral system (follow the language, Arabic-Indic, or
  western digits). It also downloads a consistent SQLite snapshot and restores
  an uploaded one after validating its header and tables, keeping a safety copy
  first.

### Manual books and covers

- **Add a book** (Discover) creates a local catalogue entry with Arabic/English
  title and author, language, category, and optional metadata (description, page
  count, year, publisher, ISBN). The book is stored in SQLite like seeded titles.
- **Cover uploads** are stored under `uploads/covers/<bookId>-<timestamp>.<ext>`
  and served through the authenticated local file route (`/api/files/covers/...`).
  File signatures are checked (PNG/JPG/WEBP/GIF) and size is limited to 2 MB.
  When a cover is missing, the typographic BookNest fallback is shown.

Progress and goal arithmetic live in pure modules
(`src/lib/library/transitions.ts`, `src/lib/goals/progress.ts`), and every query
and mutation is scoped to the authenticated user in the service layer.

### Reviews, lists, and the profile

- One review per reader and book, enforced by a unique constraint; saving again
  updates the existing review instead of creating a second one.
- List names are unique per reader. Adding a book appends it to the end, moves
  rewrite the whole order in one transaction, and deleting a list cascades to
  its items.
- Avatars are stored under `uploads/avatars/<userId>-<timestamp>.<ext>` and
  served through an authenticated route that only returns files belonging to
  the signed-in reader. File signatures are checked, so a renamed executable is
  rejected.
- Changing the password revokes every other session on this device but keeps the
  current one, so the reader is not signed out mid-edit.

### Formatting preferences

- Each account stores `calendar` (`gregory` or `hijri`) and `numerals`
  (`locale`, `arab`, or `latn`) in SQLite. Values are normalised on read, so a
  hand-edited database falls back to Gregorian and language-default digits.
- `createFormatter(locale, user)` in `src/lib/format.ts` binds the interface
  language and the account preferences into one `number`, `percent`, `date`,
  `monthYear`, `monthShort`, and `hijriDate` helper used across server and client
  components.
- Dates follow the chosen calendar (Hijri uses Umm al-Qura). Activity-chart
  month buckets are grouped as Gregorian months, so their labels and the
  best-month caption stay Gregorian even when individual dates are Hijri.
- `locale` numerals follow the interface (Arabic-Indic for Arabic, western for
  English); `arab` and `latn` pin the digits regardless of language.

### Backup and restore

- **Download backup** checkpoints SQLite and streams a copy of the current
  database; nothing is uploaded anywhere.
- **Restore** accepts a `.db` file up to 100 MB, checks the SQLite header and
  that the expected tables exist, copies the current database to
  `backups/pre-restore-*.db`, then replaces the file and reconnects Prisma.
  Restored sessions usually keep the reader signed in; if not, sign in again.

### Authentication

- Accounts are stored in SQLite. Passwords are hashed with bcrypt (cost 12) and
  are never logged or returned to the browser.
- Sessions are database-backed: the browser holds a random token in an
  `httpOnly`, `sameSite=lax` cookie, while only the token's SHA-256 hash is
  stored. Sessions last 30 days and are deleted on sign-out.
- The proxy only performs an optimistic cookie check. Every protected layout
  and data call also verifies the session through `src/lib/auth/dal.ts`.
- Sign-in attempts are throttled in memory (5 per email per 15 minutes).
- The local database separates each account's library; signing in as a
  different reader never exposes another reader's data.
- When serving over HTTPS, set `BOOKNEST_SECURE_COOKIES=1` in `.env` so the
  session cookie is marked `Secure`.

## Scripts

| Script                | Purpose                                                   |
| --------------------- | --------------------------------------------------------- |
| `npm run dev`         | Start the development server                              |
| `npm run build`       | Production build                                          |
| `npm run start`       | Serve the production build                                |
| `npm run lint`        | ESLint (Next.js + TypeScript + a11y rules)                |
| `npm run typecheck`   | `tsc --noEmit`                                            |
| `npm run format`      | Prettier, including Tailwind class sorting                |
| `npm run test:unit`   | Unit tests (Vitest, jsdom)                                |
| `npm run test:db`     | Database tests against a disposable seeded SQLite         |
| `npm test`            | Unit tests followed by database tests                     |
| `npm run test:e2e`    | Playwright end-to-end flows (starts a dev server on 3100) |
| `npm run check:i18n`  | Verifies `ar` and `en` dictionaries stay in sync          |
| `npm run audit:rtl`   | Flags physical left/right utilities in the source         |
| `npm run db:generate` | Regenerate the Prisma client                              |
| `npm run db:migrate`  | Create and apply a migration during development           |
| `npm run db:deploy`   | Apply committed migrations (no prompts)                   |
| `npm run db:seed`     | Create or refresh the demo account and catalogue          |
| `npm run db:studio`   | Browse the local database with Prisma Studio              |
| `npm run db:reset`    | Drop the database, reapply migrations, reseed             |

## Project structure

```text
messages/               ar.json / en.json (all UI copy, 660 keys)
prisma/                 schema.prisma, migrations, seed.ts, local SQLite files
public/fonts/           self-hosted Cairo + IBM Plex Sans Arabic (OFL)
public/icon.svg         application icon
scripts/                i18n and RTL audits, shared ICU placeholder parsing
src/app/[locale]/(app)/ protected app routes (dashboard, discover, library, reading, goals, reviews, lists, profile, settings, design)
src/app/[locale]/(auth)/ sign-in and sign-up routes
src/app/api/            authenticated avatar files and database backup download
src/components/ui/      shadcn/ui primitives (adapted for logical direction)
src/components/auth/    localized auth forms and fields
src/components/books/   covers, status badges, catalogue cards
src/components/library/ add-to-library, shelf actions, filters, library cards
src/components/reading/ progress and session forms
src/components/goals/   goal form and removal dialog
src/components/reviews/ rating stars, review form, edit dialog, delete action
src/components/lists/   list dialogs, add-book form, reorder and remove actions
src/components/profile/ profile form, avatar uploader, password form, statistics cards
src/components/settings/ backup, restore, and calendar/numeral preference forms
src/components/dashboard/ monthly activity chart and analytics
src/components/layout/  sidebar, topbar, mobile navigation, locale/theme switches
src/components/common/  page headers, stat cards, empty states
src/config/             navigation map, site metadata, demo account
src/i18n/               routing, navigation helpers, request config
src/lib/auth/           schemas, bcrypt, sessions, cookies, DAL, server actions
src/lib/catalog/        catalogue queries, filters, localization, presentation
src/lib/library/        status constants, transitions, schemas, services, queries
src/lib/reading/        session schemas, services, queries
src/lib/goals/          goal progress, schemas, services, queries
src/lib/reviews/        review schemas, upsert/delete services, queries, actions
src/lib/lists/          list schemas, ordered services, queries, actions
src/lib/profile/        profile schemas, services, avatar storage, actions
src/lib/preferences/    calendar/numeral options, schemas, service, server action
src/lib/backup/         database paths, snapshot/restore service, server action
src/lib/dashboard/      dashboard aggregates, pure streak and best-month metrics
src/lib/db/             Prisma client singleton (server-only)
src/lib/                formatting, localization config, class utilities
src/proxy.ts            locale negotiation + optimistic session-cookie gate
tests/unit/             schemas, throttling, tokens, hashing, transitions, goals, RTL
tests/integration/      migrations, seed, auth lifecycle, services, seeded queries
tests/e2e/              auth, shell, localized routes, discovery, library, reading, goals, Phase 05, Phase 06
```

## Design language

- Parchment `#F5F0E6`, forest `#234C3B`, sage `#A8B5A0`, copper `#B87950`,
  charcoal `#292D2A`.
- Deep-forest sidebar, parchment canvas with a faint dotted paper texture.
- IBM Plex Sans Arabic for headings, Cairo for body text, both self-hosted with
  `arabic` and `latin` subsets — no network requests at runtime.
- All spacing, borders, radii, and text alignment use logical utilities
  (`ms`/`me`, `ps`/`pe`, `start`/`end`, `text-start`/`text-end`), so the swap
  between RTL and LTR is structural rather than cosmetic.
- Arabic uses Arabic-Indic numerals and English uses western digits by default;
  each reader can override digits and switch displayed dates to Hijri
  (Umm al-Qura) from Settings. See `src/lib/format.ts`.

The internal design reference is available at `/ar/design` (or `/en/design`).

## Local data

Everything lives in SQLite files under `prisma/`, which are ignored by git:

| File             | Purpose                                    |
| ---------------- | ------------------------------------------ |
| `prisma/dev.db`  | Development database used by `npm run dev` |
| `prisma/test.db` | Disposable database for `npm run test:db`  |
| `prisma/e2e.db`  | Disposable database for Playwright         |

`DATABASE_URL` is read from `.env`; Prisma resolves relative SQLite paths from
the schema directory. The backup button streams a copy of `prisma/dev.db`, while
uploaded avatars live in `uploads/avatars/` and restored safety copies go to
`backups/`. Everything works offline and without any service.

## Honest empty states

New accounts see real zeros until their own books exist; nothing is fabricated.
The seeded demo account is marked `isDemo` and is the only source of sample
data, so a real reader's empty library is never mistaken for demo content. The
account menu and profile label demo sessions explicitly.

## Roadmap

1. **Phase 01 — Foundation & RTL design system** ✅
2. **Phase 02 — Prisma + SQLite schema, migrations, seed data** ✅
3. **Phase 03 — Local authentication, sessions, authorization** ✅
4. **Phase 04 — Library, discovery, reading tracker, goals** ✅
5. **Phase 05 — Reviews, lists, profile, settings, backup/restore** ✅
6. **Phase 06 — Dashboard analytics and reading preferences** ✅

Deferred catalogue content tasks: the taxonomy currently seeds 7 of the 15
planned categories, and book covers are either catalogued `coverPath` artwork or
BookNest's typographic fallback; per-book cover uploads to `uploads/covers/` are
not implemented. Neither affects the analytics or preference features.

## License

Private project. Fonts are licensed under the SIL Open Font License.
