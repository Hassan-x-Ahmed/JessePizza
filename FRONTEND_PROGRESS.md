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
| Stack | React 19, Vite 8, JavaScript (JSX), Tailwind CSS 4, React Context, native `fetch`, ESLint 10, Vitest 5, React Testing Library, jsdom. Self-hosted fonts from Fontsource (Lobster, Fraunces, DM Sans). React Router allowed later, not installed. |
| Node | 22.22.2+, 24.15+ or 26+ (required by jsdom) |
| Current phase | Homepage (01B) and database-driven menu (02A) committed; menu verified with mocks only, live API pending. Next: product customization (ticket 02B). |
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
| 01B | Visual design implementation | Layout committed and pushed; final assets pending | Approved references (received) | Combined commit "feat: implement responsive homepage, navigation and database-driven menu" (hash recorded in the next update) | Lint, 14 tests, build pass; browser check at 9 widths | Not complete until approved photography and logo are integrated. See section 3. |
| 01C | Project documentation | Done, pushed | 01 | [`30246b9`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/30246b925dd6305731b9cbbeee1514a73b1f1b2b) | n/a | This file and `BACKEND_UPDATES.md`. |
| 02 / 02A | Dynamic database menu | Committed and pushed; live check pending | 01B; BE-00 for live checks | Combined commit "feat: implement responsive homepage, navigation and database-driven menu" (hash recorded in the next update) | Lint, 34 tests, build pass; browser QA with mock API at 5 widths | Built against mocked responses only. Not yet run against the real backend. |
| 02B | Product customization | Not started | 02A; BE-04 and BE-05 for real sizes and options | — | Not run | Next ticket. |
| 03 | Context shopping cart | Not started | 02A | — | Not run | |
| 04 | Checkout integration | Not started | 03; BE-00 for live checks | — | Not run | |
| 05 | Assignment 1 verification | Not started | 02–04; BE-00 | — | Not run | Runs the ten acceptance scenarios. |
| 06–09 | Administration | Deferred | — | — | — | Admin stays "Coming soon". |
| 10 | Commercial storefront enhancements | Not started | 01B assets; restaurant content | — | Not run | |
| 11 | Performance, SEO and accessibility | Not started | 10 | — | Not run | |
| 12 | Commercial ordering discovery | Not started | Owner answers | — | n/a | Research only; no checkout code. |

## 3. Completed work

### Ticket 02A — Interactive restaurant menu (21 December 2026, not yet committed)

| Area | What exists |
|---|---|
| API service | `src/api/http.js`: base URL from `VITE_API_URL` (default `http://localhost:4000`, `/api` appended once), JSON parsing, network / HTTP / malformed errors, cancellation. `src/api/menu.js`: `GET /api/menu` and normalization in one place. |
| Normalization | Decimal-string prices to integer minor units; missing, zero or invalid prices rejected (never shown as free); `is_available` mapped explicitly (`true`, `1`, `"1"`); null descriptions allowed; unusable rows dropped with a notice. Future `currency`, `image_url`, `image_alt`, `variants` and `option_groups` are read when present. |
| Currency | Prices shown in the backend's currency, PKR today ("Rs. 1,250", decimals only when meaningful). Switches to USD only when the API says so. Never converted or relabelled. |
| States | Spinner and skeleton cards while loading; friendly error with Try again and a call link; empty database; no search results with Reset filters. |
| Filters | Category chips built from the returned data (All plus each category); name search; filtering makes no new request; result count announced to screen readers. |
| Cards | Photo (or labelled placeholder), name, price, italic description, Sold out badge; sold-out dishes stay visible and muted. Phones: compact rows with a thumbnail. Tablet and desktop: two columns of photo cards. |
| Order panel shell | Receipt-style "My order" panel, sticky beside the menu from 1024px. Shows an empty state and a call link only; the cart is ticket 03. |
| Homepage cards | Pizza, Wings and Hoagies scroll to the menu and select **every** category whose name contains "pizza", "wing" or "hoagie" (all matching chips are marked). If none exists the menu says so and shows everything. |
| Motion | Cards rise in briefly when the category changes; chip and card hover transitions; all off with reduced motion. |


### Ticket 01B — Homepage visual implementation (21 December 2026, not yet committed)

Built from the approved references in `docs/references/`: `homepage-desktop.png` and `homepage-mobile.png` for the page, `menu-desktop.png` for the navbar.

| Area | What exists |
|---|---|
| Header | Two levels: deep green contact strip (location left, tel link right) and cream bar with Menu and Daily Specials left, Catering and Visit Us right, and a thick-over-thin red rule. Fixed to the top; a spacer of the full height stops the page jumping. |
| Logo | Centred script wordmark with a brush underline, positioned against the whole header and independent of link widths. Rises 28px into the strip on desktop and 12px on tablets. On phones it sits just below the strip, as in the mobile reference, because the strip text needs the width. Cream outline for contrast. Links to the top. Uses `src/assets/brand/logo.*` automatically when supplied. |
| Header on scroll | Compacts after 120px and expands again only above 40px, so it never flickers at one threshold. Strip collapses, bar and logo shrink, over 300ms. |
| Active section | Menu and Visit Us are marked current while their section crosses the middle of the screen. |
| Mobile navigation | Hamburger, centred logo and directions pin. Slide-in drawer with Menu, Daily Specials, Catering, Visit Us, Call restaurant and Get directions; backdrop, close button, Escape, focus trap, focus return, scroll lock, closes after a choice. |
| Hero | "Fresh from the oven." with "Try our buttered garlic crust.", View menu (to `#menu`) and Call to order (tel link). Darkening only behind the copy. Separate phone and desktop photos through `<picture>` once supplied. Height set by the viewport width, never `100vh`. |
| Checkerboard divider | Two rows of tomato and cream squares, CSS gradient, 18px desktop and 14px phone. |
| What's cooking? | Red italic heading with green strokes and a pizza doodle; Pizza, Wings and Hoagies cards with arched photos (CSS radius, not baked into the image), label and arrow. Three across at every width; arrows hidden below 360px. |
| Promotions | Daily specials and Catering cards linking to the restaurant's current pages. Side by side from 1024px, stacked below. |
| Menu section | `#menu` says the online menu is coming and links to the restaurant's current menu and phone. Category cards and View menu lead here; no filtering is claimed. |
| Footer (`#visit`) | Address, Call, Get directions, hours, concept disclosure and "Admin · Coming soon" as plain text. |
| Concept disclosure | Small caption at the foot of the hero and a line in the footer, instead of the old top banner, so the navbar composition stays intact. `noindex` unchanged. |
| Animation | CSS only. Hero image settles from 1.04 scale over 1.2s; heading, subtitle and buttons rise 20px in sequence, finished by 0.9s. Section heading and cards reveal once on scroll, cards 80ms apart. Hover: photo zoom, arrow nudge, underline growth. Buttons press in slightly. Reduced motion turns it all off. Content is visible if scripts or animations fail. |

**Placeholders (not final):**

- No approved photographs or logo file have been supplied. The hero shows an original illustrated pizza labelled "Illustration · photo coming soon"; category and promotion images show a labelled pizza doodle.
- The logo is a temporary Lobster lettering treatment.
- Daily Specials and Catering link to the restaurant's existing pages.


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

**Placeholders at the time (replaced in 01B):**

- The Menu section said "Our online menu is not available yet." No API call is made.
- The My order section said "Online ordering is not available yet."
- `public/mark.svg` is an original placeholder pizza-slice mark, not the restaurant's logo.
- There were no photos. The layout was structural.

## 4. Project architecture

### Current files

```
.
├── index.html                      Page shell: metadata, noindex, favicon
├── docs/references/                Approved design references (PNG)
├── public/mark.svg                 Favicon
├── src/
│   ├── main.jsx                    Fonts, motion check, mounts <App />
│   ├── App.jsx                     Navbar, HomePage, Footer
│   ├── App.test.jsx                Component tests
│   ├── index.css                   Tailwind, design tokens, header geometry, animation
│   ├── test-setup.js               Test cleanup
│   ├── assets/
│   │   ├── index.js                Asset registry: finds supplied files, null when missing
│   │   ├── brand/                  logo.svg or logo.png (empty)
│   │   ├── images/                 Photography (empty)
│   │   └── illustrations/
│   │       └── pizza-doodle.svg    Original line-art doodle
│   ├── api/
│   │   ├── http.js                 Base URL, JSON, errors, cancellation
│   │   └── menu.js                 GET /api/menu and normalization
│   ├── utils/
│   │   └── money.js                Minor units and currency formatting
│   ├── components/
│   │   ├── menu/
│   │   │   ├── MenuSection.jsx     #menu: states, filters, grid, order panel
│   │   │   ├── CategoryFilter.jsx  Category chips
│   │   │   ├── MenuSearch.jsx      Search field
│   │   │   ├── MenuGrid.jsx        Dish list (map with dish.id keys)
│   │   │   ├── DishCard.jsx        One dish
│   │   │   ├── DishCardSkeleton.jsx Loading placeholder
│   │   │   ├── MenuMessage.jsx     Error, empty and no-result messages
│   │   │   └── OrderPanel.jsx      Receipt panel shell
│   │   ├── common/
│   │   │   ├── Button.jsx          Link styled as primary, outline or text button
│   │   │   ├── ArtImage.jsx        Photo, or labelled placeholder when missing
│   │   │   ├── CheckerDivider.jsx  Two-row checkerboard strip
│   │   │   ├── SectionHeading.jsx  Script-style heading with decorations
│   │   │   └── icons.jsx           Arrow, phone, pin, menu, close, underline
│   │   ├── layout/
│   │   │   ├── Navbar.jsx          Contact strip, nav bar, logo, compact state
│   │   │   ├── Wordmark.jsx        Logo file or temporary lettering
│   │   │   ├── MobileMenu.jsx      Accessible slide-in drawer
│   │   │   └── Footer.jsx          Visit us, hours, disclosure, admin notice
│   │   └── home/
│   │       ├── HeroBanner.jsx      Props-driven hero
│   │       ├── HeroPlaceholder.jsx Illustrated stand-in for the hero photo
│   │       ├── CategoryShowcase.jsx  "What's cooking?" section
│   │       ├── CategoryCard.jsx    One arched category card
│   │       └── PromotionalCards.jsx  Daily specials and Catering cards
│   ├── hooks/
│   │   ├── useMenu.js              Menu loading, error and retry state
│   │   ├── useScrollCompact.js     Header compact state with hysteresis
│   │   ├── useActiveSection.js     Current in-page section
│   │   └── useReveal.js            One-time reveal on scroll
│   ├── pages/
│   │   └── HomePage.jsx            Homepage composition; shared menu filter state
│   └── config/
│       └── restaurant.js           Restaurant details, links, hours, hero copy, currency, nav links
├── vite.config.js, eslint.config.js, package.json, .env.example, README.md
```

Components read restaurant details and navigation from `src/config/restaurant.js` and artwork from `src/assets/index.js`; they do not hard-code them.

### Planned (not yet created)

| File | Ticket | Purpose |
|---|---|---|
| `src/context/CartContext.jsx` | 03 | Cart state, add, remove, clear, count and total |
| `src/components/OrderPanel.jsx` | 03 | Desktop receipt and mobile drawer |
| `src/api/orders.js` | 04 | Order submission |

Business logic (API, money, cart rules) stays in `api/`, `utils/`, `hooks/` and `context/`, separate from presentation components.

## 5. Frontend API integration

Backend status refers to the code at `d43b762`; none of it has been run yet.

| Endpoint | Frontend feature | Backend status | Frontend integration | Dependencies | Outstanding changes |
|---|---|---|---|---|---|
| `GET /api/menu` | Menu, categories, filters | Implemented, not runtime-verified | **Implemented (02A); verified with mocked responses only** | BE-00 for live checks | BE-01 menu data and category names, BE-02 currency, BE-03 images (all additive; frontend already reads them) |
| `GET /api/menu/:id` | Acceptance test 02; order recheck | Implemented, not runtime-verified | Not started | BE-00 | None |
| `POST /api/orders` | Checkout | Implemented, not runtime-verified | Not started (ticket 04) | BE-00 | Name-length 400, idempotency (BE-07) |
| `POST/PUT/DELETE /api/menu`, `GET /api/orders`, `PUT /api/orders/:id/status` | Admin | Implemented, unauthenticated | Not used (admin deferred) | — | Must be protected before deployment (BE-10) |
| `GET /api/health`, `/api/specials`, `/api/restaurant`, `POST /api/v2/orders` | Health check, specials, restaurant details, commercial checkout | **Proposed only** | Not started | BE-00, BE-08, BE-09, BE-06 | See `BACKEND_UPDATES.md` |

## 6. Design system

**Approved direction: Concept C with elements of A.** A modern New York pizzeria layout with oversized editorial headlines, close-up food photography and a prominent mobile menu action, plus classic American character: a retro wordmark, tomato red on warm cream and one restrained checkerboard accent.

| Token | Value | Use |
|---|---|---|
| `paper` | `#FFF8EC` | Page background |
| `paper-light` | `#FFFCF6` | Card surfaces |
| `ink` | `#241C18` | Text, hero background |
| `tomato` | `#A52B20` | Checkerboard, button hover |
| `accent` | `#C51612` | Logo, primary buttons, headings, rules |
| `basil` | `#28513B` | Decorations, focus outline |
| `forest` | `#173F1C` | Contact strip, nav text, footer |
| `rule` | `#E4D7C5` | Borders |

| Area | Direction |
|---|---|
| Typography | Three self-hosted families (SIL Open Font License): **Lobster** for the temporary wordmark; **Fraunces** (variable, soft setting) for headings, navigation and buttons; **DM Sans** for body text. Fluid `clamp()` sizes as tokens: `text-hero`, `text-section`, `text-card`, `text-promo`, `text-lead`. Tabular figures for prices and hours. |
| Responsive | Mobile first, from 320px. Desktop navigation from 1024px; hamburger below. Logo overlaps the strip from 640px. Category cards stay three across; promotion cards stack below 1024px. Future menu: about 1280px wide with two dish columns and a 320–360px sticky receipt. |
| Visual references | **Approved** and stored in `docs/references/`. `menu-desktop.png` defines the navbar. |
| Imagery | Approved photography only, supplied by the project lead. Files dropped into `src/assets/images/` replace placeholders automatically. Never infer a dish from an image file name. |
| Components | Function components with props; restaurant details and links from config; Tailwind utilities with the shared tokens; semantic HTML. No UI kit. |
| Animation | CSS transitions and keyframes plus `IntersectionObserver`; no animation library. Hover and press feedback about 200–400ms, header changes 300ms, hero entrance under 1.2s. Reveal once, never loop. Everything off with reduced motion, and content stays visible if animation fails. No carousels, parallax or loading screens. |
| Accessibility | Visible focus, 44px touch targets where practical, text labels for every status, keyboard-operable navigation and drawer, readable at 200% zoom. |

## 7. Testing record

Results are on the committed tree (01B + 02A), 21 December 2026.

| Check | Result | Date | Details |
|---|---|---|---|
| `npm run lint` | **Passed** | 21 Dec 2026 | 01B working tree. Also passed on `9eb8fb9`. |
| `npm run test` | **Passed** | 21 Dec 2026 | 34 of 34 in 4 files, no React warnings. 02A adds: price parsing and formatting, availability flags, null descriptions, future fields, API base URL, network / 500 / malformed / wrong-shape errors, loading then data, sold out, data-driven categories with no extra request, search and reset, error then Try again, empty database, homepage card selects a category, missing category notice. 01B: hero props; nav destinations; every in-page link has a target; logo to top; all call links use the tel link; drawer opens, focuses, locks scroll, closes on Escape, close button and link, returns focus, traps Tab; three category cards; promotion links; disclosure; admin notice not interactive. (Ticket 01 had 3.) |
| `npm run build` | **Passed** | 21 Dec 2026 | 01B working tree |
| `npm audit` | **Passed** | 21 Dec 2026 | 0 vulnerabilities after adding the font packages |
| Browser testing | **Passed** (headless) | 21 Dec 2026 | Production preview in headless Microsoft Edge: no console errors or warnings |
| Responsive testing | **Passed** (headless) | 21 Dec 2026 | 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920px: no horizontal overflow, logo never clipped and never touches strip text or links |
| Header behaviour | **Passed** (headless) | 21 Dec 2026 | Compacts at 700px scroll; stays compact at 100px, expands at 20px |
| Reduced motion | **Passed** (headless) | 21 Dec 2026 | No animation class; all sections visible |
| 200% zoom | **Passed** (approximation) | 21 Dec 2026 | 720 CSS px at 2× scale: mobile header, no overflow. Not tested with real browser zoom. |
| Touch targets | **Passed** (headless) | 21 Dec 2026 | All links and buttons have at least a 44px-tall touch area. The strip phone link uses an invisible 44px hit area; the header now compacts by sliding up rather than clipping the strip, so the layout is unchanged. |
| Keyboard-only use, screen reader, real phones | **Not run** | | Keyboard behaviour covered by unit tests only |
| Backend connectivity | **Blocked** | 21 Dec 2026 | Nothing listening on `localhost:4000`; the frontend makes no API calls yet |
| Menu visual QA (02A) | **Passed** (mock API) | 21 Dec 2026 | Headless Edge against a local mock returning the backend's response shape: 1440, 1024, 768, 390, 320px with no overflow; 2 columns + 352px sticky panel at 1440; panel hidden below 1024; chips scroll inside their strip on phones; filter, search, card navigation, loading, error and Try again all work; no console errors. **Not an integration test.** |
| Acceptance scenarios 01–10 | **Not run** | | Need the menu, cart and checkout, and a running API |

## 8. Known issues and blockers

| Issue | Impact | Owner | Tracked in |
|---|---|---|---|
| Approved photography and logo not supplied | Hero, category and promotion images are placeholders; logo is temporary lettering. 01B not fully complete. | Project lead | 01B |
| Hero headline font | References use a condensed heavy serif; Fraunces is wider | Hassan | 01B review |
| Backend not available locally | Blocks live verification of the 02A menu and tickets 03–05 | Safeer | BE-00 |
| Category names differ from homepage cards | Seed categories have no Wings or Hoagies, so those cards show "not on the online menu yet". Pizza matches only "Classic Pizzas"; seed pizzas in "Spicy & BBQ" and "Gourmet & Specialty" are not matched because their names lack "pizza". | Safeer, owner | BE-01 |
| Menu data is sample data, not Jessie's products | Demo shows unrelated dishes | Safeer, owner | BE-01 |
| Prices are PKR; the site's currency is USD | Prices show as Rs. until the backend stores USD; never relabelled | Safeer | BE-02 |
| No product image fields | Menu will use neutral illustrations | Safeer | BE-03 |
| No sizes or variants | Cannot offer 13-inch, 16-inch, tray or half/whole choices | Safeer | BE-04 |
| No customization | Cannot offer sauce, crust or topping choices | Safeer | BE-05 |
| Accessibility testing incomplete | Keyboard-only, screen reader and real devices not tested | Hassan | 05, 11 |
| Restaurant approval pending | Name, contact details, artwork and publication need the owner's approval | Team | 10 |
| Real identity and USD vs. assignment brief | The assignment asks for an original brand and rupee prices; the team chose the real restaurant | Team | Assignment 1 |
| Admin API is unauthenticated | Anyone reaching the API can change the menu or read orders | Safeer | BE-10 |

## 9. Upcoming development

**02 — Live check** (when BE-00 is done)
- Run acceptance tests 01–03 and 07–09 against a disposable database; confirm field types match the mocks.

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

**01B — Final assets** (when supplied)
- Add the approved photos and logo under `src/assets/` with the names in `src/assets/index.js`; placeholders disappear automatically.
- Re-check cropping at all widths and compare with the references.

## 10. Changelog

| Date | Ticket | Commit | Change |
|---|---|---|---|
| 21 Dec 2026 | 00 | — | Environment and backend review. Backend `d43b762` read; local API not running. |
| 21 Dec 2026 | 00B | — | Project direction, academic requirements and acceptance checklist recorded in internal planning notes. Later revised to a single Jessie's Pizza site. |
| 21 Dec 2026 | 01 | [`9eb8fb9`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/9eb8fb9fce468b742cdda28ba5497d2735f18d23) | React, Vite, Tailwind, ESLint, Vitest; design tokens; Navbar, HeroBanner, Footer; restaurant configuration; concept preview protection. |
| 21 Dec 2026 | 01C | [`30246b9`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/30246b925dd6305731b9cbbeee1514a73b1f1b2b) | Added `FRONTEND_PROGRESS.md` and `BACKEND_UPDATES.md`. |
| 21 Dec 2026 | 01B | Not yet committed | Homepage and responsive navigation from the approved references: two-level header with overlapping logo, mobile drawer, hero, checkerboard, category showcase, promotion cards, menu notice, new footer; self-hosted fonts; animations; 14 tests. `BACKEND_UPDATES.md` examples now use labelled illustrative prices. |
| 21 Dec 2026 | 02A | Not yet committed | Database-driven menu: API service, normalization, money formatting, `useMenu`, filters, search, dish cards, loading / error / empty states, sticky order panel shell, homepage category selection; 20 new tests. |
| 21 Dec 2026 | 01B, 02A | Combined commit (see above) | Pre-commit cleanup: removed duplicate reference PNGs from `public/refImgaes/` (verified identical to `docs/references/`; build 7.5 MB to 1 MB); 44px touch area for the strip phone link; Pizza card selects all matching categories. 01B and 02A committed together because they share several files. |
