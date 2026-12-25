# Frontend progress — Jessie's Pizza

Permanent tracker for the frontend. Update it after every ticket. Never mark planned work as done.

## Storefront update, 25 December 2026

Local branch `hassan/storefront-polish` based on `0b80f20`. The older ticket table below is historical. Homepage artwork, grouped menus, cart and checkout are in the base checkout. This update adds redesigned navigation, menu cards, dish details and checkout, Lockport weekday hours, ingredient search and dedicated Specials and Catering views. Current offers and catering options remain on the restaurant’s website.

Use `npm run demo` for a local, synthetic checkout. A browser test with Jalapeno Fiery Tikka and Cheesy Garlic Breadsticks returned a demo receipt for Rs. 2,250. No order was stored. Use `npm run dev` for Safeer’s service. Live integration, approved US menu data, confirmation of hours and artwork, and owner approval remain pending. Admin stays deferred.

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
| Current phase | Homepage photography and grouped menu on the feature branch. Full build, browser QA and live API verification remain pending. |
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
| 01B | Visual design implementation | Layout committed and pushed; final assets pending | Approved references (received) | [`a788598`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/a788598cf04b30b93c6d0d721a78bb3ef1749ea7) | Lint, 14 tests, build pass; browser check at 9 widths | Not complete until approved photography and logo are integrated. See section 3. |
| 01C | Project documentation | Done, pushed | 01 | [`30246b9`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/30246b925dd6305731b9cbbeee1514a73b1f1b2b) | n/a | This file and `BACKEND_UPDATES.md`. |
| 02 / 02A | Dynamic database menu | Committed and pushed; live check pending | 01B; BE-00 for live checks | [`a788598`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/a788598cf04b30b93c6d0d721a78bb3ef1749ea7) | Lint, 34 tests, build pass; browser QA with mock API at 5 widths | Built against mocked responses only. Not yet run against the real backend. |
| 02B | Product customization | Implemented, not yet committed; live sizes and options blocked | 02A; BE-04 and BE-05 for real sizes and options; BE-06 to order them | Not yet committed | Lint, 51 tests, build pass; browser QA with mock API at 5 widths | Works today for simple products (details and call to order). Sizes, options and instructions are shown only when the API supplies them and cannot be ordered online yet. |
| 03 | Context shopping cart | Implemented, not yet committed | 02A, 02B | Not yet committed | Lint, 70 tests, build pass; browser QA with mock API at 1440, 1024, 768, 390 and 320px | Session-only cart; checkout button shown but disabled until ticket 04. Not run against the real backend. |
| 04 | Checkout integration | Implemented, not yet committed; live check blocked | 03; BE-00 for live checks | Not yet committed | Lint, 93 tests, build pass; browser QA with a mock of the order API at 1440, 768, 390 and 320px | Built to the order route in backend `d43b762` (source read 21 December 2026). **Not yet run against the real backend.** |
| 05 | Assignment 1 verification and frontend quality audit | Frontend audit done (not yet committed); acceptance scenarios against the real backend **blocked** | 02–04; BE-00 | Not yet committed | Lint, 93 tests, build, audit pass; browser audit at 9 widths (320–1920px) with a mock API | `QA_REPORT.md`. Four defects fixed. Acceptance tests 01–03 and 06–08 still need a disposable backend. |
| 06–09 | Administration | Deferred | — | — | — | Admin stays "Coming soon". |
| 10 | Commercial storefront enhancements | Not started | 01B assets; restaurant content | — | Not run | |
| 11 | Performance, SEO and accessibility | Not started | 10 | — | Not run | |
| 12 | Commercial ordering discovery | Not started | Owner answers | — | n/a | Research only; no checkout code. |

## 3. Completed work

### Homepage photography and grouped menu · 23 December 2026

The preview uses 14 generated food images, including separate desktop and mobile hero crops. They are illustrative and require restaurant approval. A valid API image URL takes precedence over an exact local dish match. Unrecognized dishes keep their placeholder.

The category strip now jumps between sections. Search narrows all sections and hides empty ones. The cart remains shared. These changes supersede the earlier category filter and placeholder descriptions below. Verify narrow screens, keyboard navigation and sticky header spacing before release.

### Ticket 05 — Full frontend quality audit (21 December 2026, not yet committed)

| Area | What was done |
|---|---|
| Report | `QA_REPORT.md`: verified results, issues and fixes, acceptance status, blockers, untested scenarios, screenshot evidence, Assignment 1 and commercial readiness. |
| Coverage | Lint, tests, build, `npm audit`; layout at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px; accessibility structure, contrast, focus and keyboard-only ordering; 200% zoom (approximated); reduced motion; error states including a real "backend stopped" run; local performance; visual comparison with the references; console. All earlier QA scripts re-run on the final build. |
| Fixes | F1 logo link kept at least 44px tall in the compact phone header. F2 contrast of small muted text raised to WCAG AA (sold-out price, counters, photo placeholder label, unavailable cart item). F3 phone number no longer breaks across lines in the cart. F4 menu cards now show the same availability as the cart after checkout re-reads the menu. |
| Evidence | 15 screenshots in `docs/qa/`. |
| Not done | Acceptance scenarios against the real backend and database (no disposable backend available). No new features. |

### Ticket 04 — Checkout and order confirmation (21 December 2026, not yet committed)

| Area | What exists |
|---|---|
| Entry | "Review order" in the desktop receipt or the phone drawer opens the checkout dialog: centred on desktop and tablet, full screen on phones with the total and button fixed at the bottom. |
| Review | Itemized, editable order (quantity where allowed, Remove), item count and total, name field, and a concept-preview notice that orders go to the project’s test system, not the restaurant. Empty orders cannot be placed. |
| Name | Required; trimmed; at most 120 characters, counted as characters as the database does; live counter; error shown in place with focus moved to the field. Nothing is sent while it is invalid. |
| Before sending | The menu is read again. If any price or availability changed, the cart is updated, the change is shown and nothing is sent until the customer places the order again. If the menu cannot be reached, nothing is sent. |
| Sending | `POST /api/orders` with `customer_name`, `items` (`dish_id`, `quantity`) and `total`. Sent once: a ref blocks double taps before re-render, the button shows "Placing your order…", the dialog cannot be closed meanwhile, and nothing retries automatically. 20-second limit. |
| Success | Only a 201 with a positive integer `orderId` counts. The cart is then cleared and a receipt-style confirmation shows the database order number, the customer’s name, the items and the server’s `total_amount` (with a note if it differs from the estimate). "Back to the menu" closes it and moves focus to the menu heading. |
| Rejected | 400, 404 or 500: "Your order was not placed", the server’s message, items kept. The menu is read again so a dish that sold out is marked and must be removed. |
| Uncertain | Connection lost after sending, timeout, or a success response without a valid order id: "We couldn’t confirm your order". The cart is kept and the customer chooses "Back to my order" or "Try again anyway", with a warning that this may record the order twice. |
| Not included | No payment, delivery, tracking or scheduling. |

### Ticket 03 — Shopping cart (21 December 2026, not yet committed)

| Area | What exists |
|---|---|
| State | React Context (`CartProvider`, `useCart`) with a reducer in `src/utils/cart.js`, kept separate from the components. Session only: held in memory, nothing saved to the browser; a reload starts a new order. Lives above the page, so it survives category changes and searches. |
| Adding | From the product dialog ("Add to order"). The cart re-checks the dish before adding: sold-out dishes, invalid choices and sizes or options the order API cannot accept are refused. A plain dish can be added once; its dialog then shows a disabled "Already in your order" and its card shows "✓ In your order". |
| Custom items (ready for later) | Different sizes or options become separate lines; identical choices merge, up to 20. Lines with choices can be edited in the product dialog and keep their place. Shown with fixture data only, because live sizes and options are not orderable yet. |
| Totals | Count and subtotal use `reduce` over integer minor units; line totals are unit price times quantity. Labelled "Subtotal": no tax, delivery or fees are added. One currency per cart. |
| Menu changes | When menu data loads, each line is re-checked: changed prices are updated and flagged ("Price updated, was …"); sold-out or removed dishes are marked "No longer available", left out of the totals and must be removed before checkout. |
| Desktop receipt | Sticky "My order" panel with the perforated edge from the reference: name, choices in italics, quantity control where more than one is allowed, line price, Edit and Remove, dashed rule, item count, subtotal and a "Review order" button. |
| Phones and tablets | Below 1024px, a floating bar shows the item count and subtotal once something is added; it opens a slide-up "My order" drawer with the same contents. The footer gains bottom space so the bar never covers it. |
| Checkout action | "Review order" is shown but disabled, with a note that online checkout is coming soon and a call link. Order submission is ticket 04. |
| Accessibility | Drawer is a modal dialog (focus on Close, Tab trapped, Escape and backdrop close, page scroll locked, focus returns to the bar). Every cart change is announced politely. Quantity and Remove buttons name their dish. After a removal, focus moves to the running total. |

### Ticket 02B — Product customization (21 December 2026, not yet committed)

| Area | What exists |
|---|---|
| Dialog | Every dish card has a button ("Details", "Choose size" or "Customize"; disabled "Sold out" when unavailable) that opens a product dialog. Desktop and tablet: centred modal with the photo on the left, scrolling choices on the right and a sticky footer. Phones: full-screen sheet with the photo on top and a sticky footer that respects the safe area. |
| Data-driven choices | Sizes, sauce, crust, cheese, toppings and any other group are rendered only when the API returns `variants` or `option_groups` (BE-04, BE-05). Nothing is invented: a plain backend row shows its name, description, price and quantity only. Required groups, single or multiple choice and limits come from `min_select` and `max_select`; sold-out sizes and options are disabled. |
| Reusable parts | `ChoiceGroup` (fieldset and legend; radio buttons or checkboxes with prices) is used for sizes and every option group. `QuantityControl` has labelled minus and plus buttons. |
| Pricing | Live total = size price (or dish price) + option prices, times quantity, in integer minor units; announced to screen readers. Shown in the API currency, never converted. |
| Validation | On submit: required groups, sold-out choices, choice limits, quantity range and instruction length. Errors appear in the group, the group is marked invalid and focus moves to its first choice. |
| Accessibility | `role="dialog"` with `aria-modal`, named by the dish; focus starts on Close; Tab stays inside; Escape, Close and the backdrop close it; page scrolling is locked; focus returns to the card button. Shares one dialog hook with the mobile navigation drawer. |
| Motion | Sheet slides up on phones; modal fades and settles on wider screens; off with reduced motion. |
| Safe ordering | Online ordering is not live yet, so the dialog offers "Call to order". The Add button appears only when the cart (ticket 03) supplies it **and** the API supports every chosen size and option. A configuration the order API cannot accept shows a preview notice and the call link instead. Capabilities live in `src/config/ordering.js` and are all off. |
| Quantity | One per simple dish, matching the current order API (one line per dish). Up to 20 for customizable dishes once supported. |
| Selected item for ticket 03 | `buildSelectedItem()` returns `{ key, dishId, name, currency, variant, options, instructions, quantity, maxQuantity, unitPriceMinor, lineTotalMinor, unsupported }`. The `key` is the same for identical configurations, so the cart can merge them. |
| Special instructions | Textarea (255 characters with a counter) shown only when instructions are supported by the order API (BE-06). Hidden today. |

### Ticket 02A — Interactive restaurant menu (`a788598`, 21 December 2026)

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


### Ticket 01B — Homepage visual implementation (`a788598`, 21 December 2026)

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
├── docs/qa/                        QA screenshot evidence (ticket 05)
├── QA_REPORT.md                    Frontend quality audit (ticket 05)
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
│   ├── context/
│   │   ├── cartContext.js          Cart context object
│   │   └── CartProvider.jsx        Session-only cart state and actions
│   ├── api/
│   │   ├── http.js                 Base URL, JSON, errors, cancellation
│   │   ├── menu.js                 GET /api/menu and normalization
│   │   └── orders.js               POST /api/orders, name check, outcome of a submission
│   ├── utils/
│   │   ├── money.js                Minor units and currency formatting
│   │   ├── customize.js            Selection, price, validation, selected item
│   │   └── cart.js                 Cart reducer, count and subtotal
│   ├── components/
│   │   ├── product/
│   │   │   ├── ProductModal.jsx    Product dialog (modal or phone sheet)
│   │   │   ├── ChoiceGroup.jsx     Reusable size or option group
│   │   │   └── QuantityControl.jsx Minus and plus quantity buttons
│   │   ├── menu/
│   │   │   ├── MenuSection.jsx     #menu: states, filters, grid, order panel
│   │   │   ├── CategoryFilter.jsx  Category chips
│   │   │   ├── MenuSearch.jsx      Search field
│   │   │   ├── MenuGrid.jsx        Dish list (map with dish.id keys)
│   │   │   ├── DishCard.jsx        One dish
│   │   │   ├── DishCardSkeleton.jsx Loading placeholder
│   │   │   ├── MenuMessage.jsx     Error, empty and no-result messages
│   │   │   └── OrderPanel.jsx      Sticky desktop receipt
│   │   ├── checkout/
│   │   │   ├── CheckoutDialog.jsx  Review, name, place order
│   │   │   ├── OrderConfirmation.jsx  Receipt with the database order number
│   │   │   └── UncertainOutcome.jsx   No clear answer: keep cart, no automatic retry
│   │   ├── cart/
│   │   │   ├── CartContents.jsx    Receipt body: lines, count, subtotal, checkout
│   │   │   ├── CartLine.jsx        One line: choices, quantity, Edit, Remove
│   │   │   └── MobileCart.jsx      Floating cart bar and slide-up drawer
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
│   │   ├── useCart.js              Reads the cart context
│   │   ├── useCheckout.js          Checkout steps: re-check menu, send once, outcome
│   │   ├── useModalDialog.js       Focus, Tab trap, Escape and scroll lock for dialogs
│   │   ├── useScrollCompact.js     Header compact state with hysteresis
│   │   ├── useActiveSection.js     Current in-page section
│   │   └── useReveal.js            One-time reveal on scroll
│   ├── pages/
│   │   └── HomePage.jsx            Homepage composition; shared menu filter state
│   ├── config/
│   │   ├── restaurant.js           Restaurant details, links, hours, hero copy, currency, nav links
│   │   └── ordering.js             What the order API supports; quantity and instruction limits
│   └── test/
│       └── fixtures.js             Test-only data for sizes and options (never used by the app)
├── vite.config.js, eslint.config.js, package.json, .env.example, README.md
```

Components read restaurant details and navigation from `src/config/restaurant.js` and artwork from `src/assets/index.js`; they do not hard-code them.

Business logic (API, money, cart rules) stays in `api/`, `utils/`, `hooks/` and `context/`, separate from presentation components.

## 5. Frontend API integration

Backend status refers to the code at `d43b762`; none of it has been run yet.

| Endpoint | Frontend feature | Backend status | Frontend integration | Dependencies | Outstanding changes |
|---|---|---|---|---|---|
| `GET /api/menu` | Menu, categories, filters | Implemented, not runtime-verified | **Implemented (02A); verified with mocked responses only** | BE-00 for live checks | BE-01 menu data and category names, BE-02 currency, BE-03 images (all additive; frontend already reads them) |
| `GET /api/menu` — `variants`, `option_groups` | Product dialog sizes and options (02B) | **Proposed only** (BE-04, BE-05) | **Implemented (02B); verified with test fixtures and a mock API only.** Ordering them is disabled. | BE-04, BE-05; BE-06 to order | Agree a response shape for size-specific option prices (see BE-05 open question) |
| `GET /api/menu/:id` | Acceptance test 02; order recheck | Implemented, not runtime-verified | Not started | BE-00 | None |
| `POST /api/orders` | Checkout | Implemented, not runtime-verified | **Implemented (04); verified with unit tests and a local mock only. Not run against the real backend.** | BE-00 and a confirmed disposable database | Name-length 400; duplicate protection (BE-07), now more urgent: see section 8 |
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

Results below are on the 02B + 03 + 04 working tree unless a row says otherwise, 21 December 2026.

| Check | Result | Date | Details |
|---|---|---|---|
| `npm run lint` | **Passed** | 21 Dec 2026 | 02B + 03 + 04 working tree. Also passed on `9eb8fb9` and `a788598`. |
| `npm run test` | **Passed** | 21 Dec 2026 | 93 of 93 in 10 files, no React warnings (34 on `a788598`, 51 after 02B, 70 after 03). 04 adds: name required and limited to 120 characters; payload shape (`customer_name`, `dish_id`, `quantity`, `total`); one POST with JSON headers; 201 with order id and server total (number or decimal string); missing or invalid id, unreadable 201, 200, lost connection and timeout treated as uncertain without retry; 400, 404, 500 and unreadable 502 treated as rejected without retry; review with editing and total; invalid name sends nothing; one POST despite repeated clicks and submits, then order number shown, focus moved, cart cleared, back to menu; server total shown when it differs; rejection keeps the cart and marks the sold-out line; price change stops before sending; unreachable menu sends nothing; uncertain outcome keeps the cart without retrying; empty order cannot be placed. 03 added: 03 adds: reducer add, count and reduce subtotal, remove (3 dishes then remove one: 3 items 3450.50, then 2 items 1900.00, backend units); duplicate plain dish refused; sold-out and not-yet-orderable configurations refused; mixed currency refused; distinct configurations kept apart, identical merged up to 20; quantity clamped; edit in place and merge with a twin; price change flagged and availability changes followed; unchanged menu leaves state untouched; empty cart; add from the dialog with live count, subtotal and announcement; "Already in your order"; sold-out card disabled; cart kept across category change; disabled checkout with its note; mobile bar and drawer (focus, remove, Escape, focus return); custom lines with quantity controls and editing (fixture data). 02B adds: variant and option normalization (free options allowed, broken rows dropped); plain row is a simple product limited to 1; default selection; radio replace and checkbox limit; price = size + options; validation messages; selected-item shape and merge key; unsupported configurations flagged; dialog shows no invented groups for a simple product; Close focused, Escape closes and returns focus; fixture sizes, sauce, crust and toppings with live total; topping limit; required-group error with focus; normalized item passed to the cart callback; preview notice and no Add button when the API cannot accept the configuration; card opens the dialog; sold-out card button disabled. 02A adds: price parsing and formatting, availability flags, null descriptions, future fields, API base URL, network / 500 / malformed / wrong-shape errors, loading then data, sold out, data-driven categories with no extra request, search and reset, error then Try again, empty database, homepage card selects a category, missing category notice. 01B: hero props; nav destinations; every in-page link has a target; logo to top; all call links use the tel link; drawer opens, focuses, locks scroll, closes on Escape, close button and link, returns focus, traps Tab; three category cards; promotion links; disclosure; admin notice not interactive. (Ticket 01 had 3.) |
| `npm run build` | **Passed** | 21 Dec 2026 | 02B + 03 + 04 working tree |
| `npm audit` | **Passed** | 21 Dec 2026 | 0 vulnerabilities after adding the font packages |
| Browser testing | **Passed** (headless) | 21 Dec 2026 | Production preview in headless Microsoft Edge: no console errors or warnings |
| Responsive testing | **Passed** (headless) | 21 Dec 2026 | 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920px: no horizontal overflow, logo never clipped and never touches strip text or links |
| Header behaviour | **Passed** (headless) | 21 Dec 2026 | Compacts at 700px scroll; stays compact at 100px, expands at 20px |
| Reduced motion | **Passed** (headless) | 21 Dec 2026 | No animation class; all sections visible |
| 200% zoom | **Passed** (approximation) | 21 Dec 2026 | 720 CSS px at 2× scale: mobile header, no overflow. Not tested with real browser zoom. |
| Touch targets | **Passed** (headless) | 21 Dec 2026 | All links and buttons have at least a 44px-tall touch area. The strip phone link uses an invisible 44px hit area; the header now compacts by sliding up rather than clipping the strip, so the layout is unchanged. |
| Keyboard-only ordering | **Passed** (headless, mock API) | 21 Dec 2026 | Ticket 05: Tab and Enter only from the menu to the confirmation at 390px (through the cart drawer) and 1440px. |
| Screen reader, real phones, Firefox and Safari | **Not run** | | Not available in this environment |
| Frontend quality audit (05) | **Passed** after fixes (headless, mock API) | 21 Dec 2026 | No overflow or undersized targets at 9 widths; no unnamed controls, unlabeled fields, duplicate ids or heading skips (page and all dialogs); no contrast failures on plain backgrounds; focus ring on every tested stop; error states correct; LCP 0.07 s desktop and 1.85 s on emulated slow mobile, CLS 0.003; no console errors. Details in `QA_REPORT.md`. |
| Backend connectivity | **Blocked** | 21 Dec 2026 | Nothing listening on `localhost:4000`; the frontend makes no API calls yet |
| Menu visual QA (02A) | **Passed** (mock API) | 21 Dec 2026 | Headless Edge against a local mock returning the backend's response shape: 1440, 1024, 768, 390, 320px with no overflow; 2 columns + 352px sticky panel at 1440; panel hidden below 1024; chips scroll inside their strip on phones; filter, search, card navigation, loading, error and Try again all work; no console errors. **Not an integration test.** |
| Product dialog QA (02B) | **Passed** (mock API) | 21 Dec 2026 | Headless Edge, mock rows plus one mock customizable dish: 1440, 1024 and 768px show a centred modal with the photo on the left; 390 and 320px a full-screen sheet with the photo on top. Footer stays at the bottom after scrolling the choices; no horizontal overflow; focus starts on Close; 40 Tab presses stay inside; Escape closes, unlocks the page and returns focus to the card button; backdrop closes; topping limit and live total correct; no console errors. **Not an integration test.** Validation state checked in unit tests only, because the Add button is not offered until ticket 03. |
| Cart QA (03) | **Passed** (mock API) | 21 Dec 2026 | Headless Edge, mock seed rows. 1440px: three dishes added, receipt shows lines, 3 items and subtotal; re-opening a dish shows "Already in your order"; panel sticks at 96px; category change keeps the order; Remove updates to 2 items and moves focus to the total. 390, 768 and 320px: bar appears only after adding, sits 12px above the bottom, no horizontal overflow, footer text stays 40px clear of it; drawer opens with focus on Close, Tab stays inside, Escape closes and returns focus to the bar. 1024px: bar hidden, receipt shown. No console errors. **Not an integration test.** Price and availability changes checked in unit tests only. |
| Checkout QA (04) | **Passed** (mock API) | 21 Dec 2026 | Headless Edge against a local in-memory copy of the backend’s order route. 1440px: review opens with focus on Close; empty name shows the error, focuses the field and sends nothing; placing sends `{"customer_name":"Test Customer","items":[{"dish_id":1,"quantity":1},{"dish_id":7,"quantity":1}],"total":1900}` and shows Order #101 with the total; cart empties; Back to the menu focuses the menu heading. Slow server: "Placing your order…", Escape blocked, two clicks and a submit send one POST. Sold out at the server: "Your order was not placed", cart kept. Dropped connection: "We couldn’t confirm your order", cart kept (the browser resent the POST itself; see section 8). 390 and 320px full-screen sheet, 768px centred; no horizontal overflow; confirmation focused; cart bar gone after ordering. No console errors. **Not an integration test.** |
| Live order integration | **Blocked** | 21 Dec 2026 | Nothing on `localhost:4000` and no confirmed disposable database. No request was sent to any shared or live API. |
| Acceptance scenarios 01–10 | **Blocked** (real backend) | 21 Dec 2026 | Frontend parts of 04, 05, 07–10 verified against the mock; 01–03 and the database part of 06 need a disposable backend. See `QA_REPORT.md` section 4. |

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
| Sizes and options are preview only | The dialog can show them when the API supplies them, but they cannot be ordered until BE-06 accepts them | Safeer | BE-04 to BE-06 |
| Size-specific option prices | No agreed response shape; the dialog would use the flat option price | Safeer, Hassan | BE-05 open question |
| Simple dishes limited to one per order | Follows the course requirement to prevent duplicate dishes (one line per plain dish, quantity 1). Corrected 21 Dec 2026: the order API does accept `quantity` (default 1, no upper limit), so this is a product decision, not an API limit. | Hassan, team | Assignment 1 |
| Cart is lost on reload | Session-only by design (in memory). Decide later whether to keep it in session storage | Hassan | Later |
| Live order test not run | No disposable backend and database were available, so `POST /api/orders` has only been tested against mocks | Safeer, Hassan | BE-00, 05 |
| Browser resends an interrupted order | In a headless Edge test, when the server dropped the connection after receiving an order, the browser itself sent the same POST a second time (one `fetch` call, two requests). The frontend cannot stop this; the backend should de-duplicate (BE-07). The "We couldn’t confirm your order" screen warns the customer. | Safeer | BE-07 |
| Accessibility testing incomplete | Keyboard-only ordering and automated checks pass; screen readers, real devices and Firefox/Safari not tested | Hassan | 11 |
| Restaurant approval pending | Name, contact details, artwork and publication need the owner's approval | Team | 10 |
| Real identity and USD vs. assignment brief | The assignment asks for an original brand and rupee prices; the team chose the real restaurant | Team | Assignment 1 |
| Admin API is unauthenticated | Anyone reaching the API can change the menu or read orders | Safeer | BE-10 |

## 9. Upcoming development

**02 — Live check** (when BE-00 is done)
- Run acceptance tests 01–03 and 07–09 against a disposable database; confirm field types match the mocks.

**05 — Assignment 1 verification (remaining part)**
- Frontend audit done (`QA_REPORT.md`). Still to do once BE-00 is available:
- Run the checkout scenarios against a confirmed disposable backend, including the real `orderId` and `total_amount`.
- Run acceptance scenarios 01–10 against a disposable database; record pass or fail with evidence and screenshots.

**01B — Final assets** (when supplied)
- Add the approved photos and logo under `src/assets/` with the names in `src/assets/index.js`; placeholders disappear automatically.
- Re-check cropping at all widths and compare with the references.

## 10. Changelog

| Date | Ticket | Commit | Change |
|---|---|---|---|
| 23 Dec 2026 | Homepage refresh | Feature branch | Added food photography, local dish images and scrollable category sections. |
| 21 Dec 2026 | 00 | — | Environment and backend review. Backend `d43b762` read; local API not running. |
| 21 Dec 2026 | 00B | — | Project direction, academic requirements and acceptance checklist recorded in internal planning notes. Later revised to a single Jessie's Pizza site. |
| 21 Dec 2026 | 01 | [`9eb8fb9`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/9eb8fb9fce468b742cdda28ba5497d2735f18d23) | React, Vite, Tailwind, ESLint, Vitest; design tokens; Navbar, HeroBanner, Footer; restaurant configuration; concept preview protection. |
| 21 Dec 2026 | 01C | [`30246b9`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/30246b925dd6305731b9cbbeee1514a73b1f1b2b) | Added `FRONTEND_PROGRESS.md` and `BACKEND_UPDATES.md`. |
| 21 Dec 2026 | 01B | Not yet committed | Homepage and responsive navigation from the approved references: two-level header with overlapping logo, mobile drawer, hero, checkerboard, category showcase, promotion cards, menu notice, new footer; self-hosted fonts; animations; 14 tests. `BACKEND_UPDATES.md` examples now use labelled illustrative prices. |
| 21 Dec 2026 | 02A | Not yet committed | Database-driven menu: API service, normalization, money formatting, `useMenu`, filters, search, dish cards, loading / error / empty states, sticky order panel shell, homepage category selection; 20 new tests. |
| 21 Dec 2026 | 01B, 02A | Combined commit (see above) | Pre-commit cleanup: removed duplicate reference PNGs from `public/refImgaes/` (verified identical to `docs/references/`; build 7.5 MB to 1 MB); 44px touch area for the strip phone link; Pizza card selects all matching categories. 01B and 02A committed together because they share several files. |
| 21 Dec 2026 | 01B, 02A | [`a788598`](https://github.com/Hassan-x-Ahmed/JessePizza/commit/a788598cf04b30b93c6d0d721a78bb3ef1749ea7) | Hash recorded for the combined 01B and 02A commit above. |
| 21 Dec 2026 | 02B | Not yet committed | Product customization: dialog (desktop modal, phone sheet), reusable choice groups and quantity control, data-driven sizes and options, live price, validation, shared dialog hook (also used by the navigation drawer), normalized selected item for ticket 03, ordering capabilities config, test fixtures; 17 new tests. `BACKEND_UPDATES.md`: frontend status for BE-04 and BE-05 and an open question on size-specific option prices. |
| 21 Dec 2026 | 03 | Not yet committed | Shopping cart: React Context with a separate reducer; add from the product dialog with duplicate, sold-out and capability checks; distinct custom configurations and editing; quantity where allowed; reduce totals in minor units with no tax or fees; price and availability re-check; sticky desktop receipt with Edit and Remove; mobile cart bar and slide-up drawer; disabled "Review order" until ticket 04; 19 new tests. |
| 21 Dec 2026 | 04 | Not yet committed | Checkout and confirmation: order service for `POST /api/orders` (built to the route in backend `d43b762`), name validation, menu re-check before sending, single submission without automatic retry, rejected and uncertain outcomes that keep the cart, cart cleared only after a valid 201, receipt-style confirmation with the database order number and the server total; "Review order" enabled; 23 new tests. Found that the browser itself can resend an interrupted POST; recorded for BE-07. |
| 21 Dec 2026 | 05 | Not yet committed | Full frontend quality audit and `QA_REPORT.md` with screenshot evidence in `docs/qa/`. Fixed: compact phone logo touch target, low-contrast muted text, phone number wrapping in the cart, menu cards not reflecting availability found at checkout. Live acceptance scenarios remain blocked on a disposable backend. |
