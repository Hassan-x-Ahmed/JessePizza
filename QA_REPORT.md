# QA report — Jessie's Pizza frontend (concept)

Ticket 05 · full frontend quality audit · 21 December 2026

| | |
|---|---|
| Scope | Customer frontend: homepage, navigation, database-driven menu, product dialog, cart, checkout and confirmation. Admin is "Coming soon" and out of scope. |
| Build tested | Working tree after ticket 05 fixes (on top of commit `a788598`, with tickets 02B–05 not yet committed) |
| Backend reference | [`Syedsafeeruddin/pizza-foodhub-app` @ `d43b762`](https://github.com/Syedsafeeruddin/pizza-foodhub-app/tree/d43b7623a0829b898334b2a3eea5b4573b34bb2a), still the latest commit on 21 December 2026 |
| Browser | Microsoft Edge (Chromium), headless, driven through the DevTools protocol against `npm run preview` |
| API used | **A local mock** that reproduces the backend's `GET /api/menu` (the eight seed dishes) and `POST /api/orders` (same validation, status codes and response fields). **The real backend was not available** (nothing listening on `localhost:4000`, no disposable MySQL database). |

**How to read this report.** "Verified" means the check was run and passed on the stated setup. Results against the mock prove the frontend's behaviour only; they are **not** API integration results. Section 7 lists what has not been tested at all.

---

## 1. Summary

| Area | Result |
|---|---|
| Lint, unit and component tests, production build, dependency audit | **Pass** (93 of 93 tests; 0 vulnerabilities) |
| Responsive layout, 320–1920px (9 widths) | **Pass**: no horizontal overflow, no undersized touch targets |
| Functional flows (menu, filters, search, product dialog, cart, checkout) | **Pass** against the mock API |
| Error states (backend stopped, HTTP 500, malformed, empty, order rejected, uncertain outcome) | **Pass**; "backend stopped" was tested with no server running |
| Accessibility (automated checks and keyboard-only ordering) | **Pass** after fixes; screen readers and real devices not tested |
| Performance (local preview) | Good: LCP 0.07 s desktop, 1.85 s on emulated slow mobile; CLS ≤ 0.003 |
| Console | No errors or warnings outside deliberate failure tests |
| Live API integration | **Blocked**: no disposable backend available |
| Assignment 1 readiness | Frontend features complete; **database evidence still required** (section 8) |
| Commercial launch readiness | **Not ready** (section 9) |

---

## 2. Verified results

### 2.1 Build, dependencies and tests

| Check | Result | Details |
|---|---|---|
| `npm run lint` | Pass | ESLint 10, no warnings |
| `npm run test` | Pass | 93 of 93 tests in 10 files, no React warnings |
| `npm run build` | Pass | `dist` 1.1 MB in total; JavaScript 286 kB (87 kB gzipped); CSS 49 kB (10 kB gzipped); the rest is self-hosted fonts |
| `npm audit` | Pass | 0 vulnerabilities |
| Dependencies | Pass | 18 direct packages, one lockfile (npm). No UI kit, router, state library or animation library. |
| Page metadata | Pass | `lang="en"`, viewport, description, `noindex, nofollow` (concept preview) |

### 2.2 Responsive layout

Headless Edge at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px. The page was scrolled from top to bottom at each width.

| Check | Result |
|---|---|
| Horizontal overflow anywhere on the page | None at any width |
| Elements outside the viewport | Only the closed navigation drawer, which is deliberately off-screen and inert |
| Interactive elements under 44px tall (excluding links inside sentences) | None after fix F1 |
| Mobile cart bar (below 1024px) | Appears only after adding; stays 12px above the bottom; the footer gains space so the bar never covers it |
| Desktop receipt (1024px and up) | Sticky at 96px from the top while scrolling the menu |
| 200% zoom (approximated: 640 CSS px at 2× scale) | Mobile layout, no overflow, no undersized targets |
| Reduced motion | Animation class not applied; all four reveal sections fully visible |

### 2.3 Functional testing (mock API)

| Flow | Result |
|---|---|
| Menu loads eight dishes in four categories from the API | Pass |
| Category chips, search, reset; homepage Pizza card selects every category containing "pizza" | Pass |
| Product dialog: details, price, quantity rules, focus, Escape, backdrop | Pass (desktop modal, phone sheet) |
| Sizes and options (fixture data only) | Pass in tests and screenshots; not orderable on the live API (by design) |
| Add three dishes (IDs 1, 2, 7) | 3 items, Rs. 3,450; remove ID 2: 2 items, Rs. 1,900 (matches acceptance test 04 figures) |
| Add the same dish twice | Blocked ("Already in your order") |
| Sold-out dish | Card button disabled ("Sold out") |
| Cart kept across category changes and search | Pass |
| Checkout: blank name | Blocked, error shown, focus moved to the field, nothing sent |
| Checkout: valid name | One `POST /api/orders` with `{"customer_name":"…","items":[{"dish_id":1,"quantity":1},{"dish_id":7,"quantity":1}],"total":1900}`; confirmation shows the returned order number; cart cleared |
| Double click / repeated submit while sending | One request only |
| Price changed before ordering | Nothing sent; cart updated and the change shown |
| Back to the menu after ordering | Dialog closes, focus moves to the menu heading |

### 2.4 Error states

| Scenario | How it was produced | Result |
|---|---|---|
| Backend stopped, page loaded | **No server running** (real condition) | "We couldn't load the menu" with Try again and a call link |
| Backend restarted, Try again | Mock started, button pressed | Menu loads without a page reload (8 dishes, 4 categories) |
| Menu HTTP 500 | Mock | "The menu is temporarily unavailable" with Try again |
| Unreadable menu response | Mock | "The menu came back in an unexpected format" with Try again |
| Empty menu | Mock | "The menu is empty right now" with a call link |
| Order HTTP 500 | Mock | "Your order was not placed" plus the server's message; cart and name kept; no retry |
| Order rejected (dish sold out at the server) | Mock and unit tests | Not placed; cart kept; dish marked unavailable in the cart **and on its menu card** (fix F4) |
| Connection lost after sending | Mock dropping the connection | "We couldn't confirm your order"; cart kept; retry only by explicit choice |
| Menu unreachable just before ordering | Unit test | Nothing sent; "nothing was sent" message |

### 2.5 Accessibility

| Check | Result |
|---|---|
| Landmarks | One `header`, `main`, `footer`; two `nav` (main and mobile) |
| Headings | One `h1`; no skipped levels on the page or with any dialog open |
| Names and labels | Every link and button has an accessible name; every form field has a label; no duplicate ids; no images without `alt` |
| Text contrast (plain backgrounds, WCAG AA) | Pass after fix F2 (text over photos and gradients is not measured automatically) |
| Visible focus | First 45 Tab stops all show a focus ring |
| Keyboard-only ordering | **Pass at 390px and 1440px**: Tab and Enter only, from the menu to the order confirmation (including the phone cart drawer) |
| Dialogs (product, cart drawer, checkout) | `role="dialog"`, `aria-modal`, named; focus moves in; Tab is trapped; Escape closes (blocked while an order is sending); focus returns |
| Announcements | Cart changes, live totals and checkout progress announced through polite live regions; errors use `role="alert"` |

### 2.6 Performance (local preview, cache disabled)

| Profile | First contentful paint | Largest contentful paint | Layout shift | Requests | Transferred |
|---|---|---|---|---|---|
| Desktop 1440px, no throttling | 0.07 s | 0.07 s | 0.003 | 8 | 431 kB |
| Mobile 390px, 4× CPU slowdown, 1.6 Mbps, 150 ms latency | 0.95 s | 1.85 s | 0.003 | 8 | 431 kB |

Fonts are 334 kB of the 431 kB. The two Fraunces files (normal and italic, 265 kB) carry the full variable axes used for the soft display style. These are local figures, not field data, and will change once photographs are added.

### 2.7 Visual consistency

Compared with the approved references in `docs/references/`:

- **Matches the references:** the two-level header with the centred script wordmark and double red rule; the hero; the checkerboard divider; "What's cooking?" with three arched category cards; two promotion cards; "Our menu" with search and chips; two-column dish cards; the receipt-style "My order" panel with a perforated edge; the "Review order" action.
- **Consistent across screens:** colours, fonts, buttons, focus rings and motion stay the same.
- **Differences:** all photographs are labelled placeholders, because approved photos have not been supplied. The wordmark is temporary lettering. The hero headline uses Fraunces rather than the condensed serif in the reference.

---

## 3. Issues discovered and fixes applied

| # | Issue | Severity | Fix | Verified by |
|---|---|---|---|---|
| F1 | On phones the compact header scales the logo link to 0.85, making it 37px tall (target 44px) | Minor | Invisible vertical hit area on the logo link | Layout sweep: no undersized targets at any width |
| F2 | Low-contrast text on cream: sold-out price (about 3.3:1), name and instruction counters (4.35:1), "Photo coming soon" label | Moderate (WCAG AA) | Raised to 70% ink; unavailable cart item names to 60% (large bold text) | Contrast check: no failures on the page or in dialogs |
| F3 | Phone number in the cart note broke across two lines ("438- / 3900") in the narrow receipt | Cosmetic | Phone links in the cart keep to one line | Screenshot |
| F4 | After checkout re-read the menu, menu cards kept their old sold-out state until reload | Minor | Checkout shares the fresh menu with the cards (no extra request) | New assertion in the checkout test |

Earlier tickets also found and fixed issues; they are recorded in `FRONTEND_PROGRESS.md`.

---

## 4. Acceptance checklist status

Statuses use the checklist's own rule: PASS only when run as specified. **None of the ten scenarios can be marked PASS yet**, because each requires the real backend and a disposable database.

| Test | Scenario | Status | What was verified instead |
|---|---|---|---|
| 01 | `GET /api/menu` returns eight dishes in four categories | **Blocked** | Frontend renders the seed data shape correctly (mock) |
| 02 | `GET /api/menu/99` returns 404 | **Blocked** | Not used by the frontend |
| 03 | A dish inserted in MySQL appears without code changes | **Blocked** | Menu is fully data-driven (mock and tests) |
| 04 | Three dishes, then remove one | Frontend verified (mock) | 3 items Rs. 3,450, then 2 items Rs. 1,900 |
| 05 | Duplicate and sold-out additions prevented | Frontend verified (mock) | Both blocked |
| 06 | Blank name blocked; valid order returns an ID and rows exist in MySQL | **Blocked** for the database part | Blank blocked; order number shown and cart cleared (mock) |
| 07 | Express stopped: friendly error; failed order keeps cart and name | Partly verified | Menu error with no server running (real); failed order keeps cart and name (mock) |
| 08 | MySQL stopped: HTTP 500 handled | Frontend verified (mock) | 500 on menu and order handled; cart and name kept |
| 09 | Services restarted; Retry loads the menu without reload | Frontend verified (mock) | Retry recovered after the mock restarted |
| 10 | Widths, keyboard ordering, focus, zoom, build, console | Verified (mock API) | See sections 2.2 and 2.5 |

---

## 5. Remaining blockers

| Blocker | Impact | Owner | Reference |
|---|---|---|---|
| No running backend with a disposable MySQL database | Acceptance tests 01–03 and 06–08 cannot be completed; no database screenshot for Assignment 1 | Safeer | BE-00 |
| Order duplicates possible without customer action | When a connection fails after an order is sent, the browser can resend it (observed in Edge). Only server-side de-duplication can prevent it. | Safeer | BE-07 |
| Order name length not checked by the server | Names over 120 characters are blocked by the frontend only | Safeer | `BACKEND_UPDATES.md`, POST /api/orders |
| Approved photographs and logo not supplied | Placeholders throughout | Project lead | 01B |
| Prices are PKR sample data, not Jessie's menu | Commercial launch blocked; displayed as Rs., never relabelled | Safeer, restaurant | BE-01, BE-02 |
| Restaurant approval | Site must stay a noindex concept preview | Team | — |

---

## 6. Screenshot evidence

Stored in `docs/qa/`, taken from the final build on 21 December 2026 (mock API unless stated).

| File | Shows |
|---|---|
| `docs/qa/homepage-320.png` | Narrowest width, top of the page |
| `docs/qa/homepage-390-full.png` | Full phone page: hero, categories, promotions, menu, footer |
| `docs/qa/homepage-768.png` | Tablet |
| `docs/qa/homepage-1440.png` | Desktop |
| `docs/qa/homepage-1920.png` | Widest desktop |
| `docs/qa/cart-three-items-1440.png` | Database-shaped menu with a three-item receipt (acceptance 04) |
| `docs/qa/product-dialog-390.png` | Product dialog on a phone |
| `docs/qa/product-options-fixture-390.png` | Sizes and options rendered from **fixture** data (not orderable yet) |
| `docs/qa/cart-drawer-390.png` | Phone cart drawer |
| `docs/qa/checkout-390.png` | Phone checkout |
| `docs/qa/order-confirmation-1440.png` | Confirmation with order number, placed by keyboard only (mock order id) |
| `docs/qa/error-backend-stopped-390.png` | Menu error with **no server running** |
| `docs/qa/error-menu-500-1440.png` | Menu HTTP 500 |
| `docs/qa/error-order-500-1440.png` | Order HTTP 500: not placed, cart and name kept |
| `docs/qa/checkout-uncertain-1440.png` | Order outcome unknown, no automatic retry |

Still required for Assignment 1: the same order shown in MySQL (acceptance 06), and screenshots taken against the real backend.

---

## 7. Not tested

| Scenario | Why |
|---|---|
| Any request to the real backend (menu, orders, database records) | No disposable backend available |
| Firefox and Safari engines; iOS and Android devices | Only Chromium (Edge) available |
| Screen readers (NVDA, VoiceOver, TalkBack) | Not available; structure checked automatically |
| Real browser zoom at 200% and 400% | Approximated with device scaling |
| Contrast of text over photographs | Photos not supplied; automated check skips images and gradients |
| Lighthouse or field performance data | Not run; local measurements only |
| Long menus (dozens of dishes) and real photographs | No such data yet |
| Ordering sizes and options against an API | No API supports them yet (BE-04 to BE-06) |

---

## 8. Assignment 1 readiness

**Frontend: ready for verification. Submission: blocked on backend evidence.**

| Requirement | Status |
|---|---|
| A1-03, A1-04 database menu, eight dishes, four categories | Implemented; needs the real API run (test 01) |
| A1-05 prices in Pakistani Rupees | Shown as Rs. from the backend's PKR values |
| A1-06 at least six reusable components | Met: Navbar, HeroBanner, CategoryFilter, MenuGrid, DishCard, OrderPanel and others |
| A1-07 props-driven hero | Met |
| A1-08 map with unique keys | Met |
| A1-09 menu from the Express API | Implemented; real API not yet run |
| A1-10 loading spinner; A1-11 failure state with retry | Met (verified) |
| A1-12 category filtering | Met |
| A1-13 Context cart; A1-16 live count; A1-17 remove; A1-18 total with `reduce` | Met (verified) |
| A1-14 no duplicate dishes; A1-15 unavailable dishes disabled | Met (verified) |
| A1-19 customer name required | Met (verified) |
| A1-20 `POST /api/orders`; A1-21 real database order id | Implemented to the verified route; **needs the real API run** |
| A1-22 clear only after success; A1-23 keep cart on failure | Met (verified with mocks) |
| A1-24 Express and MySQL outages | Frontend handling verified; real outage tests 07–08 still to run |
| A1-01, A1-02 original identity, palette and logo | **Not met by design**: the team chose the real Jessie's Pizza identity (recorded departure) |

To finish: start the backend with a disposable database, run acceptance tests 01–10, and capture the order in MySQL.

---

## 9. Commercial launch readiness

**Not ready.** The site is a concept preview and must stay `noindex` and unpublished until the following are done:

1. Restaurant approval of the name, content and publication.
2. Approved photographs and logo.
3. The real menu in USD from the backend (BE-01, BE-02); the frontend never converts or relabels prices.
4. Order de-duplication (BE-07) and a server-side name-length check.
5. Admin routes protected or disabled (BE-10).
6. Orders routed to the restaurant, not the project database, with an agreed ordering process. There is no payment, delivery, tracking or scheduling, and none should be added without a decision.
7. Testing on real devices and browsers and with screen readers, plus a privacy notice for customer names.
