# Frontend progress — Jessie's Pizza

Permanent tracker for the frontend. Update it after every ticket. Never mark planned work as done.

## 1. Project information

| | |
|---|---|
| Project | Jessie's Pizza website (concept) — Lockport, New York |
| Frontend repository | [Hassan-x-Ahmed/JessePizza](https://github.com/Hassan-x-Ahmed/JessePizza) |
| Backend repository | [Syedsafeeruddin/pizza-foodhub-app](https://github.com/Syedsafeeruddin/pizza-foodhub-app) |
| Restaurant reference | [jessiespizzalockport.com](https://www.jessiespizzalockport.com/) |
| Frontend owner | Hassan |
| Backend owner | Safeer |
| Stack | React 19, Vite 8, JavaScript (JSX), Tailwind CSS 4, React Context, native `fetch`, ESLint 10, Vitest 5, React Testing Library, jsdom. React Router allowed later, not installed. |
| Node | 22.22.2+, 24.15+ or 26+ (required by jsdom) |
| Current phase | Foundation done. Next: database-driven menu (ticket 02). |
| Assignment 1 deadline | 23 December 2026 |
| Last updated | 21 December 2026 |

The site is a concept preview. The restaurant has not approved it; it must not be published or take real orders.

## 2. Development status

Statuses: **Done**, **In progress**, **Not started**, **Blocked**, **Deferred**.

| Ticket | Feature | Status | Dependencies | Commit | Testing | Notes |
|---|---|---|---|---|---|---|
| 00 | Environment verification | Done | — | — (no code) | Source review only | Backend reviewed at `d43b762`. Live API check pending: API not running. |
| 00B | Documentation corrections | Done | 00 | — (internal planning notes) | n/a | Project direction, requirements and acceptance checklist recorded. |
| 01 | Technical initialization | Done, pushed | 00B | [`9eb8fb9`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/9eb8fb9fce468b742cdda28ba5497d2735f18d23) | Lint, tests, build pass; browser check at 3 widths | Structural shell only; see section 3. |
| 01B | Visual design implementation | Blocked | Approved visual references | — | Not run | Final homepage layout must not be invented before references are approved. |
| 01C | Project documentation | Done, not committed | 01 | — | n/a | This file and `BACKEND_UPDATES.md`. |
| 02 | Dynamic database menu | Not started | 01; BE-00 for live checks | — | Not run | Can be built and unit-tested against mocked responses now. |
| 03 | Context shopping cart | Not started | 02 | — | Not run | |
| 04 | Checkout integration | Not started | 03; BE-00 for live checks | — | Not run | |
| 05 | Assignment 1 verification | Not started | 02–04; BE-00 | — | Not run | Runs the ten acceptance scenarios. |
| 06–09 | Administration | Deferred | — | — | — | Admin stays "Coming soon". |
| 10 | Commercial storefront enhancements | Not started | 01B; restaurant content | — | Not run | |
| 11 | Performance, SEO and accessibility | Not started | 10 | — | Not run | |
| 12 | Commercial ordering discovery | Not started | Owner answers | — | n/a | Research only; no checkout code. |

## 3. Completed work

### Ticket 01 — Technical initialization (`9eb8fb9`, 21 December 2026)

| Area | What exists |
|---|---|
| React initialization | Vite + React 19 app at the repository root, mounted in `StrictMode` from `src/main.jsx`. Written by hand, not with a scaffolder. |
| Vite | `vite.config.js` with the React and Tailwind plugins, and the Vitest settings (jsdom, setup file). |
| Tailwind | Tailwind CSS 4 through `@tailwindcss/vite`; tokens declared with `@theme` in `src/index.css`. No separate Tailwind config file. |
| ESLint | Flat config (`eslint.config.js`): recommended JavaScript rules, React Hooks rules, React Refresh rule. |
| Vitest / React Testing Library | `npm run test` runs once (no watch). `src/test-setup.js` cleans up after each test. |
| Design tokens | Colors `paper`, `ink`, `tomato`, `basil`, `rule`; `font-display` (Georgia); visible focus outline; smooth scrolling only without reduced-motion; `checkerboard` utility. |
| Navbar | Logo mark and restaurant name (links to the top), Menu link to `#menu`. |
| HeroBanner | Props-driven: `title`, `subtitle`, `tagline`; Browse menu link to `#menu`. |
| Footer | Checkerboard strip, name, address, Call and Directions links, opening hours, "Admin · Coming soon" as plain text. |
| Restaurant configuration | `src/config/restaurant.js`: name, address, phone, directions link, hours, hero text, `currency: 'USD'`, `menuDataCurrency: 'PKR'`. Details match the restaurant's website on 21 December 2026; owner confirmation pending. |
| Responsive shell | Single column, max width 80rem, works from 320px. |
| Admin Coming Soon | Plain footer text; no admin route, link, button or API call. |
| Concept preview protection | Banner "Concept preview. This is not the official website of Jessie's Pizza."; `noindex, nofollow` meta tag. |

**Placeholders (not features):**

- The Menu section says "Our online menu is not available yet." No API call is made.
- The My order section says "Online ordering is not available yet." There is no cart.
- `public/mark.svg` is an original placeholder pizza-slice mark, not the restaurant's logo.
- There are no photos. The layout is structural and will change in 01B.

## 4. Project architecture

### Current files

```
.
├── index.html              Page shell: metadata, noindex, favicon
├── public/
│   └── mark.svg            Placeholder logo mark
├── src/
│   ├── main.jsx            Mounts <App /> in StrictMode
│   ├── App.jsx             Page layout: banner, Navbar, HeroBanner, menu and order placeholders, Footer
│   ├── App.test.jsx        Component tests
│   ├── index.css           Tailwind import and design tokens
│   ├── test-setup.js       Test cleanup
│   ├── components/
│   │   ├── Navbar.jsx      Header and main navigation
│   │   ├── HeroBanner.jsx  Promotional hero (props: title, subtitle, tagline)
│   │   └── Footer.jsx      Contact, directions, hours, admin notice
│   └── config/
│       └── restaurant.js   Single source for restaurant details and currency
├── vite.config.js          Vite, Tailwind and Vitest configuration
├── eslint.config.js        Lint rules
├── package.json            Scripts and dependencies (npm, one lockfile)
├── .env.example            VITE_API_URL=http://localhost:4000
└── README.md               Setup and commands
```

Components read restaurant details from `src/config/restaurant.js`; they do not hard-code them.

### Planned (not yet created)

| File | Ticket | Purpose |
|---|---|---|
| `src/api/http.js` | 02 | Base URL from `VITE_API_URL`, JSON handling, errors, cancellation |
| `src/api/menu.js` | 02 | Menu requests and normalization |
| `src/hooks/useMenu.js` | 02 | Loading, error, retry and data state |
| `src/utils/money.js` | 02 | Integer minor-unit arithmetic and currency formatting |
| `src/components/CategoryFilter.jsx`, `MenuGrid.jsx`, `DishCard.jsx` | 02 | Menu display and filtering |
| `src/context/CartContext.jsx` | 03 | Cart state, add, remove, clear, count and total |
| `src/components/OrderPanel.jsx` | 03 | Desktop receipt and mobile drawer |
| `src/api/orders.js` | 04 | Order submission |

Business logic (API, money, cart rules) stays in `api/`, `utils/`, `hooks/` and `context/`, separate from presentation components.

## 5. Frontend API integration

Backend status refers to the code at `d43b762`; none of it has been run yet.

| Endpoint | Frontend feature | Backend status | Frontend integration | Dependencies | Outstanding changes |
|---|---|---|---|---|---|
| `GET /api/menu` | Menu, categories, filters | Implemented, not runtime-verified | Not started (ticket 02) | BE-00 for live checks | BE-01 menu data, BE-02 currency, BE-03 images (all additive) |
| `GET /api/menu/:id` | Acceptance test 02; order recheck | Implemented, not runtime-verified | Not started | BE-00 | None |
| `POST /api/orders` | Checkout | Implemented, not runtime-verified | Not started (ticket 04) | BE-00 | Name-length 400, idempotency (BE-07) |
| `POST/PUT/DELETE /api/menu`, `GET /api/orders`, `PUT /api/orders/:id/status` | Admin | Implemented, unauthenticated | Not used (admin deferred) | — | Must be protected before deployment (BE-10) |
| `GET /api/health`, `/api/specials`, `/api/restaurant`, `POST /api/v2/orders` | Health check, specials, restaurant details, commercial checkout | **Proposed only** | Not started | BE-00, BE-08, BE-09, BE-06 | See `BACKEND_UPDATES.md` |

## 6. Design system

**Approved direction: Concept C with elements of A.** A modern New York pizzeria layout with oversized editorial headlines, close-up food photography and a prominent mobile menu action, plus classic American character: a retro wordmark, tomato red on warm cream and one restrained checkerboard accent.

| Token | Value | Use |
|---|---|---|
| `paper` | `#FFF8EC` | Page background |
| `ink` | `#241C18` | Text, preview banner |
| `tomato` | `#A52B20` | Brand, primary actions |
| `basil` | `#28513B` | Accents, focus outline |
| `rule` | `#E4D7C5` | Dividers |

| Area | Direction |
|---|---|
| Typography | Sturdy serif (Georgia) for the wordmark and headings; readable system sans for body and controls; tabular figures for prices. |
| Responsive | Mobile first, from 320px. Desktop menu about 1280px wide with two dish columns and a 320–360px sticky receipt; phone uses a category strip, single-column rows and a fixed View order bar. |
| Visual references | **Not yet approved.** Ticket 01 is structural. Final homepage layout waits for 01B. |
| Imagery | No product image field yet. Original illustrations and a neutral fallback until approved photos exist. Never infer a dish from an image file name. |
| Components | Function components with props; restaurant details from config; Tailwind utility classes with the shared tokens; semantic HTML. No UI kit. |
| Animation | Subtle 150–200ms feedback only; respect reduced motion. No animation library, carousels or entrance screens. |
| Accessibility | Visible focus, 44px minimum touch targets, text labels for every status (not color alone), keyboard-operable ordering, readable at 200% zoom. |

## 7. Testing record

| Check | Result | Date | Details |
|---|---|---|---|
| `npm run lint` | **Passed** | 21 Dec 2026 | Re-run on `9eb8fb9` |
| `npm run test` | **Passed** | 21 Dec 2026 | 3 of 3 on `9eb8fb9`: hero props, Browse menu anchor target, admin notice is plain text |
| `npm run build` | **Passed** | 21 Dec 2026 | Re-run on `9eb8fb9` |
| `npm audit` | **Passed** | 21 Dec 2026 | 0 vulnerabilities at install |
| `npm run dev` | **Passed** | 21 Dec 2026 | Server responded |
| Browser testing | **Passed** (limited) | 21 Dec 2026 | Production preview in headless Microsoft Edge: no console errors or warnings |
| Responsive testing | **Passed** (limited) | 21 Dec 2026 | 320, 390, 1440px: no horizontal overflow, no links under 44px tall. 768px not run. |
| Keyboard, 200% zoom, screen reader, real phones | **Not run** | | |
| Backend connectivity | **Blocked** | 21 Dec 2026 | Nothing listening on `localhost:4000`; the frontend makes no API calls yet |
| Acceptance scenarios 01–10 | **Not run** | | Need the menu, cart and checkout, and a running API |

## 8. Known issues and blockers

| Issue | Impact | Owner | Tracked in |
|---|---|---|---|
| Backend not available locally | Blocks all live API verification for tickets 02–05 | Safeer | BE-00 |
| Menu data is sample data, not Jessie's products | Demo shows unrelated dishes | Safeer, owner | BE-01 |
| Prices are PKR; the site's currency is USD | Prices show as Rs. until the backend stores USD; never relabelled | Safeer | BE-02 |
| No product image fields | Neutral illustrations only | Safeer | BE-03 |
| No sizes or variants | Cannot offer 13-inch, 16-inch, tray or half/whole choices | Safeer | BE-04 |
| No customization | Cannot offer sauce, crust or topping choices | Safeer | BE-05 |
| Visual references not approved | Blocks 01B and the final homepage | Hassan | 01B |
| Accessibility testing incomplete | Keyboard, zoom, screen reader and devices not tested | Hassan | 05, 11 |
| Restaurant approval pending | Name, contact details, artwork and publication need the owner's approval | Team | 10 |
| Real identity and USD vs. assignment brief | The assignment asks for an original brand and rupee prices; the team chose the real restaurant | Team | Assignment 1 |
| Admin API is unauthenticated | Anyone reaching the API can change the menu or read orders | Safeer | BE-10 |

## 9. Upcoming development

**02 — Dynamic database menu**
- Menu loads from `GET /api/menu` on page load; a ninth dish added to the database appears without code changes.
- Loading spinner; friendly error with Retry; separate empty-menu and no-search-results states.
- Category filter (All plus categories from the data) and name search, without new API calls.
- Rendered with `map` and `dish.id` keys. Sold-out dishes visible and disabled. Missing prices rejected, never shown as free.
- Prices formatted in the backend's currency (PKR today).

**03 — Context shopping cart**
- Cart in React Context; one line per dish; duplicates and sold-out dishes blocked.
- Live count; remove; total calculated with `reduce` in minor units.
- One order panel: sticky receipt on desktop, accessible drawer on phones.

**04 — Checkout integration**
- Customer name required (1–120 characters).
- `POST /api/orders`; show the order ID returned by the database.
- Clear the cart only after a confirmed 201; keep cart and name on any failure; never retry automatically; block double submits.

**05 — Assignment 1 verification**
- Run acceptance scenarios 01–10 against a disposable database; record pass or fail with evidence and screenshots.

**01B — Visual design implementation** (when references are approved)
- Apply Concept C with A to the existing components without changing their behaviour.

## 10. Changelog

| Date | Ticket | Commit | Change |
|---|---|---|---|
| 21 Dec 2026 | 00 | — | Environment and backend review. Backend `d43b762` read; local API not running. |
| 21 Dec 2026 | 00B | — | Project direction, academic requirements and acceptance checklist recorded in internal planning notes. Later revised to a single Jessie's Pizza site. |
| 21 Dec 2026 | 01 | [`9eb8fb9`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/9eb8fb9fce468b742cdda28ba5497d2735f18d23) | React, Vite, Tailwind, ESLint, Vitest; design tokens; Navbar, HeroBanner, Footer; restaurant configuration; concept preview protection. |
| 21 Dec 2026 | 01C | Not yet committed | Added `FRONTEND_PROGRESS.md` and `BACKEND_UPDATES.md`. |
