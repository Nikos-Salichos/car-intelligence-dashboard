# Car Market Intelligence Dashboard

React + TypeScript + Vite + Tailwind. Greek UI for used-car dealers and buyers. It talks to `CarReportsApi` (repo `CarScrapers`).

## Screens

Two sections in the header, plus the account menu (settings, sign out):

| Route | What it shows |
|---|---|
| `/opportunities?view=all` | **Όλες**: every scored listing with its net margin (conservative resale - price - *your* costs), best margin first; suspiciously cheap ones are flagged and listed last. Filters "Δημοσιεύτηκαν" (any age / last 1-30 days), "just fell below the fair price", min margin, costs. Quick choices apply at once: *Όλες*, *Φρέσκες (2 ημέρες)* (what the old "Νέες" tab showed), *Έπεσαν κάτω από τη δίκαιη*. |
| `/opportunities?view=negotiation` | **Διαπραγμάτευση**: sellers who already dropped the price (signal none/low/medium/high), with opening offer, target and savings. Two presets: *ripe* (long listed, still dear) and *all with a price drop*. |
| `/opportunities?view=flip` | **Ιδιώτης → Έμπορος**: private sellers asking less than dealers for similar cars. `&by=model` reads it per model (median to median). |
| `/brief/:listingId` | **Φάκελος** of one listing: fair price and range, price history chart, what to offer, how fast similar listings left (a line under the numbers: this listing's age vs the median of similar ones that disappeared, shown only when ≥10 are known; "left" is not "sold"), risk flags, how reliable the estimate is, **what the photos show** (AI findings with a thumbnail of the photo, severity, what to ask; the first visit analyses them, up to a minute), comparables. Opened from any row. |
| `/valuation` | **Αποτίμηση**: what a car is worth (model + year, mileage, optional fuel and engine size). |
| `/settings` | Password and two-factor authentication (MFA). |
| `/terms`, `/privacy` | Public legal pages. |

Old addresses (`?view=new` opens "Όλες" on *Φρέσκες*, `/vfmdashboard`, `/negotiation`, `/competition`, `/fair-market-price`) redirect to the new ones.
Brand, model, fuel and area (ΤΚ) are dropdowns where **several can be ticked at once**; their choices (with counts) come from the data (`GET /Reports/opportunities/filters`), so only choices that have cars appear. Models are listed under their brand, and ticking brands narrows the model list. An area reads "15 · Αττική (Pallini, Gerakas) · 4.024": prefecture and towns are taken from the listings' addresses (Latin letters), the prefecture is translated by `PREFECTURE` in `utils/labels.ts` (an unknown one is shown as written). The "Φάκελος" button opens in a new tab, so the list and its filters stay where they were.
All lists are filtered, sorted and paged **by the server**; filters apply with the button, not on every keystroke.
The estimates come from *asking* prices: differences below ~10% are market noise (tooltips and notes say so).

## Structure

```
src/
  api/          one axios client (client.ts: token + single-flight refresh), auth.ts, reports.ts, session.ts
  hooks/        useApi: load on key change, ignore late answers, Greek error text
  utils/        format.ts (money, %, km, dates), labels.ts (fuel, seller, confidence, signal)
  types/        what the API sends
  components/
    ui/         the design system: Button/LinkButton, Panel/StatTile, Field/TextInput/Select/MultiSelect/Checkbox,
                Notice/Badge/Loading/Empty, Tabs, Pagination, DataTable (table on desktop, cards on phones)
    layout/     Header (nav + account menu), Footer, Page (one width/padding for every screen)
    opportunities/  filter form, query builder, columns, cells, list (state per view), per-model table
    brief/ valuation/  parts of those screens
  pages/        one file per route (lazy loaded)
```

## Run

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check + production build
pnpm lint
```

The API address defaults to the deployed one; override with `VITE_API_BASE_URL`.
**Never commit `.env` files**: every `VITE_*` variable is shipped to the browser.

## Conventions

* **Use the ui kit** (`components/ui`) instead of writing button/card/input classes again; a new look is changed in one place.
* **One table**: add columns to `components/opportunities/columns.tsx`, not a new table. The column `key` is the server sort key.
* **All user-visible text is Greek.** Never show `err.message` (axios messages are English) or a raw API code: map codes to
  Greek in `components/brief/briefTexts.ts` / `utils/labels.ts`, with a Greek fallback for unknown codes. Numbers go through `utils/format.ts`.
* Navigation uses real links (`NavLink`/`Link`), so keyboard and middle-click work.
* The session (token, refresh token, email) is saved by `session.save` at login; a 401 triggers one shared refresh, and a failed refresh clears the session (the app shows the login screen).
* Always update this README when behaviour changes.
