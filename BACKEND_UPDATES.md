# Backend updates — Jessie's Pizza

Engineering handoff from the frontend (Hassan) to the backend (Safeer).

| | |
|---|---|
| Last updated | 21 December 2026 |
| Backend reviewed | [`Syedsafeeruddin/pizza-foodhub-app` @ `d43b762`](https://github.com/Syedsafeeruddin/pizza-foodhub-app/tree/d43b7623a0829b898334b2a3eea5b4573b34bb2a) (still the `main` head on 21 December 2026) |
| Frontend | [`Hassan-x-Ahmed/JessePizza`](https://github.com/Hassan-x-Ahmed/JessePizza) |
| Review method | Source review only. The API has **not** been run: nothing answered on `localhost:4000`. Nothing in this document is runtime-verified. |

**How to read this document**

- **Implemented** means present in the code at `d43b762`.
- **Required** means needed for the frontend tickets now in progress.
- **Illustrative prices:** every USD amount in the examples below is a made-up value chosen to show the arithmetic. None is a Jessie's Pizza price. Real prices come from the owner (BE-01).
- **Proposed** endpoints, fields and tables do not exist yet. They are suggestions for discussion, not a contract. Change them freely, then record what you actually built (section 6).

---

## 1. Project overview

We are building a commercial-quality website for **Jessie's Pizza, Lockport, New York** ([current site](https://www.jessiespizzalockport.com/)). The same site is submitted for our university Web Engineering assignments as incremental features.

| Role | Owner | Scope |
|---|---|---|
| Frontend | Hassan | React, Vite, Tailwind, client state |
| Backend | Safeer | Express, MySQL, API contract |

Current state:

- The frontend is a single React application. Ticket 01 (setup and page shell) is done. The menu, cart and checkout (frontend tickets 02–04) are next and will use the existing API.
- The admin area stays **"Coming soon"** in the frontend. The frontend will not call any admin endpoint.
- The site is a concept preview. It is not approved by the restaurant and must not take real orders.
- Assignment 1 is due **23 December 2026**. It depends on `GET /api/menu` and `POST /api/orders` keeping their current shape.

---

## 2. Existing backend audit

### 2.1 Endpoints

All responses are JSON unless noted. Every route can also return `500 {"error": "..."}`.

#### `GET /api/menu` — Implemented

| | |
|---|---|
| Request body | None |
| Response | `200` bare array ordered by `id`: `id, name, category, price, description, is_available` |
| Status codes | 200, 500 |
| Frontend compatibility | Compatible. Frontend ticket 02 normalizes the fields. |
| Required changes | None for Assignment 1. Additive fields in BE-01 to BE-04. |

Expected row (from the schema and `mysql2` defaults; not observed live):

```json
{
  "id": 1,
  "name": "Classic Margherita",
  "category": "Classic Pizzas",
  "price": "1250.00",
  "description": "San Marzano tomato base, fresh mozzarella, and basil",
  "is_available": 1
}
```

`price` is a DECIMAL and arrives as a string. `is_available` arrives as `1` or `0`. `description` can be `null`.

#### `GET /api/menu/:id` — Implemented

| | |
|---|---|
| Request body | None |
| Response | `200` single dish object (same fields), or `404 {"error": "Dish not found"}` |
| Status codes | 200, 404 (also for non-numeric or non-positive IDs), 500 |
| Frontend compatibility | Compatible. Not used by the page yet; used for acceptance test 02. |
| Required changes | None |

#### `POST /api/orders` — Implemented

Request:

```json
{
  "customer_name": "Demo",
  "items": [{ "dish_id": 1, "quantity": 1 }],
  "total": 1250
}
```

Response `201`:

```json
{ "orderId": 1, "message": "Order #1 placed!", "total_amount": 1250 }
```

| | |
|---|---|
| Behaviour | Transaction. Reads each dish, rejects missing or sold-out dishes, computes the total from database prices, saves name and price snapshots in `order_items`. `quantity` defaults to 1. `item.id` is accepted in place of `dish_id`. The client `total` is ignored. |
| Status codes | 201; 400 (missing name, empty items, invalid item, sold out); 404 (dish not found); 500 |
| Frontend compatibility | Compatible with frontend ticket 04. The frontend sends `total` for the course specification; the server total is treated as authoritative. |
| Frontend status (ticket 04) | Implemented against this route as read in `d43b762`: sends `customer_name` (trimmed, 120 characters at most), `items` as `{ dish_id, quantity }` and `total`; treats only a `201` with a positive integer `orderId` as success and shows `total_amount`; shows the `error` text for `400`, `404` and `500`; treats a lost connection, a timeout (20 seconds) or an unreadable success as "not confirmed" and never retries automatically. Re-reads `GET /api/menu` before sending. **Tested against mocks only; not yet run against this server.** |
| Required changes | See below. |

Observations:

- `customer_name` longer than 120 characters is not checked before the insert. With MySQL strict mode it becomes a `500`; otherwise it may be silently truncated. **Required:** return `400`.
- No protection against duplicate submissions. The frontend will never retry automatically, but a double tap or retry by the customer creates two orders (BE-07).
- **New evidence (21 December 2026): the browser can resend an order by itself.** In a local test with headless Microsoft Edge, a server that received a POST and then dropped the connection without answering received the same POST a second time, from a new connection, after a single `fetch` call. Browsers may resend a request when a connection fails before a response arrives. The frontend cannot prevent this, so a flaky network can create duplicate orders even with a single tap. Server-side de-duplication (BE-07 idempotency) is the only fix.
- The total is summed with JavaScript floating point. Harmless for whole rupees; fragile for USD cents (BE-02).
- `total_amount` is a number here but a DECIMAL string in `GET /api/orders`.
- The same `dish_id` can appear in several lines and is saved as several rows.
- No upper limit on `quantity`.

#### `POST /api/menu` — Implemented (admin; not used by the frontend)

| | |
|---|---|
| Request body | `name`, `category`, `price` (positive number), optional `description`, optional `is_available` |
| Response | `201` the created row (`SELECT *`, so it includes `created_at`) |
| Status codes | 201, 400, 500 |
| Required changes | Needs authentication before any public deployment (BE-10). `Boolean("false")` is `true`, so a string flag creates an available dish. |

#### `PUT /api/menu/:id` — Implemented (admin; not used by the frontend)

| | |
|---|---|
| Request body | Any of `name`, `category`, `price`, `description`, `is_available`; missing fields keep their current value |
| Response | `200` the updated row |
| Status codes | 200, 400, 404, 500 |
| Required changes | Authentication (BE-10). |

#### `DELETE /api/menu/:id` — Implemented (admin; not used by the frontend)

| | |
|---|---|
| Response | `200 {"message": "Dish deleted", "id": 3}` |
| Status codes | 200, 400, 404, 409 (dish referenced by an order), 500 |
| Required changes | Authentication (BE-10). |

#### `GET /api/orders` — Implemented (admin; not used by the frontend)

| | |
|---|---|
| Response | `200` array, newest first: `id, customer_name, total_amount, status, created_at, items[]`. Items: `id, order_id, dish_id, dish_name_snapshot, unit_price, quantity`. |
| Status codes | 200, 500 |
| Required changes | **Authentication.** Today anyone who can reach the API can read every customer name and order (BE-10). |

#### `PUT /api/orders/:id/status` — Implemented (admin; not used by the frontend)

| | |
|---|---|
| Request body | `{"status": "pending"}` or `{"status": "delivered"}` |
| Response | `200` order header only (no `items`) |
| Status codes | 200, 400, 404, 500 |
| Required changes | Authentication (BE-10). |

#### Behaviour shared by all routes

- **Malformed JSON body:** `express.json()` fails before the route runs and Express's default handler answers with an HTML error page, not JSON. **Required (small):** a JSON error handler.
- **Unknown route:** Express's default HTML 404. Recommended: JSON 404.
- **CORS:** `cors()` allows every origin.
- **Error shape:** `{"error": "message"}` everywhere. Good; BE-07 extends it without breaking it.

### 2.2 Database

Defined in `database/database.sql` (database `foodhub`).

| Table | Columns | Notes |
|---|---|---|
| `dishes` | `id` PK, `name` VARCHAR(120), `category` VARCHAR(60), `price` DECIMAL(10,2), `description` VARCHAR(255) default `''` (nullable), `is_available` BOOLEAN default true, `created_at` | Category is free text; no categories table |
| `orders` | `id` PK, `customer_name` VARCHAR(120), `total_amount` DECIMAL(10,2), `status` ENUM(`pending`,`delivered`), `created_at` | No currency, phone or pickup fields |
| `order_items` | `id` PK, `order_id` FK, `dish_id` FK, `dish_name_snapshot`, `unit_price` DECIMAL(10,2), `quantity` | Price and name snapshots already preserve history |

Relationships:

- `order_items.order_id` → `orders.id`, `ON DELETE CASCADE`.
- `order_items.dish_id` → `dishes.id`, `ON DELETE RESTRICT` (why `DELETE /api/menu/:id` returns 409 for ordered dishes).

Seed data: eight sample dishes in four categories, priced in PKR (Rs. 550–1,850), all available. **None of them are Jessie's Pizza products.**

> **Warning:** `database.sql` starts with `DROP TABLE` for all three tables. Running it again deletes every order. Never run it on a database whose records need to be kept. Use migrations instead (BE-01).

### 2.3 Project setup

| Item | Finding | Required change |
|---|---|---|
| `server/.env.example` | Contains notes in place of values, e.g. `PORT=ismain 4000 likh do`. Copied as-is, `PORT` becomes non-numeric text and the server does not listen on 4000. | Replace with working example values (section BE-10). |
| `.gitignore` | Empty at `d43b762`. A real `server/.env` would be committed. | Ignore `.env`, `node_modules/`, logs. |
| `npm test` | Placeholder that exits with an error. | Optional: add API tests (BE-10). |
| Dependencies | Express 5, mysql2, cors, dotenv | None |

---

## 3. Required backend updates — summary

| Ticket | Title | Phase | Blocks frontend? |
|---|---|---|---|
| BE-00 | Working local API and setup fixes | P0 | **Yes** — blocks every live check (tickets 02–05) |
| BE-01 | Restaurant menu data | P0 | No for development; yes for a real-menu demo |
| BE-02 | Currency and pricing | P0 | No for development; yes for showing USD |
| BE-03 | Product images | P0 | No (frontend shows a neutral illustration) |
| BE-04 | Pizza sizes and variants | P1 | Blocks size selection only |
| BE-05 | Product customization | P1 | Blocks option selection only |
| BE-06 | Order payload enhancement | P1 | Blocks variant/option checkout only |
| BE-07 | Order reliability | P1 | No; strongly recommended |
| BE-08 | Daily specials and deals | P1 | Blocks a specials section only |
| BE-09 | Restaurant configuration | P2 | No (frontend holds these values for now) |
| BE-10 | Production readiness | P2 (parts now) | No; blocks public launch |
| BE-11 | Future commercial features | Future | No |

**Rule for all tickets:** until Assignment 1 is graded, keep `GET /api/menu` and `POST /api/orders` backward compatible. Add fields; do not rename, remove or retype existing ones.

---

## 4. Implementation details

Priorities: **P0** immediate integration, **P1** enhanced ordering, **P2** commercial launch.

### BE-00 — Working local API and setup fixes

| | |
|---|---|
| Priority | P0 |
| Current behaviour | API not reachable locally. `.env.example` cannot be used as-is. `.gitignore` empty. |
| Requested behaviour | Anyone on the team can start the API against a disposable local database in a few commands. |
| Business justification | The frontend menu, cart and checkout cannot be verified against a real API without it. Assignment 1 requires a working end-to-end order. |
| Database changes | None |
| Affected endpoints | All; optional new `GET /api/health` (proposed) |

Example `server/.env.example`:

```
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=foodhub
```

Proposed `GET /api/health` response:

```json
{ "status": "ok", "database": "ok" }
```

| | |
|---|---|
| Validation | Fail at startup with a clear message if `PORT` is not a number. |
| Error handling | JSON error handler for malformed request bodies: `400 {"error": "Malformed JSON body"}`. JSON 404 for unknown routes. |
| Acceptance criteria | `npm install && npm start` with the example `.env` serves `GET /api/menu` with 200. Malformed JSON returns a JSON 400. `.env` is ignored by Git. README lists the setup steps. |
| Frontend dependencies | Live verification of frontend tickets 02–05; acceptance tests 01–09. |
| Backward compatibility | No contract change. |

### BE-01 — Restaurant menu data

| | |
|---|---|
| Priority | P0 |
| Current behaviour | Eight sample dishes in four sample categories. Category is free text. |
| Requested behaviour | The approved Jessie's Pizza menu, in its real categories, with descriptions and availability. Old sample dishes kept for order history but hidden from the menu. |
| Business justification | The site is pitched to the restaurant; sample dishes undermine the demo. The assignment still needs at least eight dishes in at least four categories. |

**Data source.** Use only menu content approved by the owner. The [current menu page](https://www.jessiespizzalockport.com/menu) shows sections such as cold and hot hoagies with whole and half portions; use it as a starting point to confirm, not as approved data.

Proposed database changes (migration, not a re-seed):

```sql
-- database/migrations/001_categories_and_listing.sql  (proposed)
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE,
  sort_order INT NOT NULL DEFAULT 0
);

ALTER TABLE dishes
  ADD COLUMN category_id INT NULL,
  ADD COLUMN slug VARCHAR(140) NULL UNIQUE,
  ADD COLUMN sort_order INT NOT NULL DEFAULT 0,
  ADD COLUMN is_listed BOOLEAN NOT NULL DEFAULT TRUE,
  ADD CONSTRAINT fk_dishes_category FOREIGN KEY (category_id) REFERENCES categories(id);

-- Keep old samples for order history, hide them from the menu.
UPDATE dishes SET is_listed = FALSE WHERE id BETWEEN 1 AND 8;
```

**Category names (frontend dependency).** The homepage has Pizza, Wings and Hoagies cards. Each selects every menu category whose name contains "pizza", "wing" or "hoagie" (any case). Please make sure the approved categories contain those words, e.g. "Pizza", "Wings", "Hoagies – Hot". If one is missing, the frontend says the category isn't on the online menu yet.

`is_listed = FALSE` hides a dish from the menu. `is_available = FALSE` keeps it visible as sold out. They mean different things.

**Safe migration**

1. Back up first: `mysqldump foodhub > backup-YYYYMMDD.sql`.
2. Add numbered files under `database/migrations/` and run them in order. Never re-run `database.sql` on a database with orders.
3. Insert the new products with new IDs. **Do not reuse IDs 1–8 for different products**: existing `order_items` rows point to them.
4. Keep `category` (text) in the API, filled from the categories table, so the current frontend keeps working.
5. Keep a separate fresh-install seed for disposable test databases.

| | |
|---|---|
| Affected endpoints | `GET /api/menu` filters `is_listed = TRUE`. `GET /api/menu/:id` still returns unlisted dishes (order history). |

Proposed `GET /api/menu` row (additive fields only):

```json
{
  "id": 9,
  "slug": "white-pizza",
  "name": "White Pizza",
  "category": "Pizza",
  "category_id": 2,
  "price": "12.00",
  "description": "Description approved by the owner.",
  "is_available": 1,
  "sort_order": 10
}
```

Illustrative values only, not real prices.

| | |
|---|---|
| Validation | Unique slugs; non-empty name and category; positive price; at least eight listed dishes in four categories. |
| Error handling | Unchanged. |
| Acceptance criteria | Menu returns only approved, listed products in their real categories. Existing orders still return their original names and prices. Migration runs on a copy of a database with orders without errors. |
| Frontend dependencies | Real-menu demo; acceptance test totals (currently computed from seed IDs 1, 2 and 7) will change and must be updated together. |
| Backward compatibility | Additive. **Timing:** switching the live data before 23 December changes Assignment 1 test expectations; agree a date with Hassan. |

### BE-02 — Currency and pricing

| | |
|---|---|
| Priority | P0 |
| Current behaviour | Prices are PKR values in DECIMAL(10,2) with no currency recorded anywhere. Totals use floating point. |
| Requested behaviour | USD prices for the restaurant menu, with the currency stated in every response that carries money. Server prices stay authoritative. |
| Business justification | The restaurant prices in US dollars. Relabelling `1250.00` PKR as `$1,250.00` would be wrong. |
| Rule | **Do not relabel existing PKR values as USD and do not convert them.** USD prices come from the approved menu (BE-01). |

Proposed database changes:

```sql
-- database/migrations/002_currency.sql  (proposed)
ALTER TABLE dishes ADD COLUMN currency CHAR(3) NOT NULL DEFAULT 'PKR';
ALTER TABLE orders ADD COLUMN currency CHAR(3) NOT NULL DEFAULT 'PKR';
-- New USD products are inserted with currency = 'USD'.
```

Existing orders keep `PKR`, so history stays correct. Keep DECIMAL(10,2) for storage.

| | |
|---|---|
| Affected endpoints | `GET /api/menu`, `GET /api/menu/:id`, `POST /api/orders`, `GET /api/orders` |

Proposed menu row and order response (additive; illustrative prices):

```json
{ "id": 9, "name": "White Pizza", "price": "12.00", "currency": "USD", "is_available": 1 }
```

```json
{ "orderId": 42, "message": "Order #42 placed!", "total_amount": 12, "currency": "USD" }
```

| | |
|---|---|
| Validation | One currency per order. Reject `400` if the items in one order have different currencies. |
| Calculation | Convert each price to integer cents (`Math.round(Number(price) * 100)`), multiply and sum in cents, convert back once. Store the result in DECIMAL. |
| Error handling | `400 {"error": "...", "code": "MIXED_CURRENCY"}` |
| Acceptance criteria | Every money field has a matching `currency`. A 3 × $12.75 line totals exactly 38.25. Old PKR orders read back unchanged. |
| Frontend dependencies | The frontend formats prices with the `currency` field; until it exists the frontend assumes PKR and shows Rs. |
| Backward compatibility | Additive. `price` stays a string and `total_amount` a number. |

### BE-03 — Product images

| | |
|---|---|
| Priority | P0 |
| Current behaviour | No image field. |
| Requested behaviour | Optional image per dish, with alt text. |
| Business justification | Food photography is central to the approved design. Missing images must not break a card. |

Proposed database changes:

```sql
-- database/migrations/003_images.sql  (proposed)
ALTER TABLE dishes
  ADD COLUMN image_url VARCHAR(500) NULL,
  ADD COLUMN image_alt VARCHAR(255) NULL;
```

Proposed fields:

```json
{ "id": 9, "name": "White Pizza", "image_url": "/images/dishes/white-pizza-800.webp", "image_alt": "White pizza with ricotta, cut into slices" }
```

```json
{ "id": 10, "name": "Turkey Hoagie", "image_url": null, "image_alt": null }
```

| | |
|---|---|
| Format | WebP (JPEG acceptable). 4:3 landscape, 1200 × 900 px source, under about 200 KB. A second 600 px width is welcome for phones. |
| Frontend handling (implemented in 02A) | Absolute `https://` URLs are used as given; paths starting with `/` are loaded from the API origin (e.g. `http://localhost:4000/images/...`). Anything else, including `data:` URLs, is ignored and a placeholder is shown. |
| Storage | Store image **files** outside the database: served statically by Express (e.g. `server/public/images/dishes/`) or by an object store or CDN later. The database stores only the path or URL. **No base64 in API JSON.** |
| Validation | `image_url` is a relative path starting with `/` or an `https://` URL. When `image_url` is set, `image_alt` is required. |
| Content | Only photos the restaurant has supplied or approved. Never infer the dish from the file name; the database row decides. |
| Acceptance criteria | A dish with an image returns both fields; one without returns `null` for both. Images load from the stated path. |
| Frontend dependencies | Dish cards and the hero. Without images the frontend shows a neutral illustration. |
| Backward compatibility | Additive. |

### BE-04 — Pizza sizes and variants

| | |
|---|---|
| Priority | P1 |
| Current behaviour | One price per dish. |
| Requested behaviour | Products may have several sizes or portions, each with its own price and availability. Products without size choice still work. |
| Business justification | The restaurant sells by size and portion: for example small 13-inch, large 16-inch, half tray and full tray pizzas, and whole and half hoagies. Confirm the exact list with the owner. |

Proposed schema:

```sql
-- database/migrations/004_variants.sql  (proposed)
CREATE TABLE dish_variants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  dish_id INT NOT NULL,
  name VARCHAR(60) NOT NULL,          -- "Small 13-inch", "Half Tray", "Whole"
  price DECIMAL(10,2) NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE RESTRICT
);
```

Rules:

- Every dish has at least one variant. A dish with no size choice has exactly one, marked `is_default`.
- `dishes.price` stays in the API as the lowest available variant price ("from" price), so the current frontend keeps working.
- `requires_variant` is `true` when a dish has more than one variant.

Proposed `GET /api/menu` row (illustrative values, not real prices; `price` is the lowest available variant):

```json
{
  "id": 9,
  "name": "White Pizza",
  "category": "Pizza",
  "price": "12.00",
  "currency": "USD",
  "is_available": 1,
  "requires_variant": true,
  "variants": [
    { "id": 31, "name": "Small 13-inch", "price": "12.00", "is_available": 1, "is_default": true },
    { "id": 32, "name": "Large 16-inch", "price": "16.00", "is_available": 1, "is_default": false },
    { "id": 33, "name": "Half Tray", "price": "22.00", "is_available": 1, "is_default": false },
    { "id": 34, "name": "Full Tray", "price": "38.00", "is_available": 0, "is_default": false }
  ]
}
```

| | |
|---|---|
| Affected endpoints | `GET /api/menu`, `GET /api/menu/:id`; ordering in BE-06 |
| Validation | Exactly one default per dish; positive prices; at least one variant per dish. |
| Error handling | Ordering an unavailable variant: `400`, code `VARIANT_UNAVAILABLE`. |
| Acceptance criteria | Single-size dishes behave as today. Multi-size dishes list their variants in `sort_order`. A dish is shown sold out only if all its variants are unavailable. |
| Frontend dependencies | Size selector in dish cards and the cart. Frontend tickets 02–04 do not need it. |
| Backward compatibility | Additive. Existing dishes get one default variant from their current price. |

Frontend status (ticket 02B): the frontend already reads `variants` exactly as shown above (`id`, `name`, `price`, `is_available`, `is_default`) and ignores rows with a missing id, name or price. It currently shows the lowest available variant as a "From" price. If `variants` is absent or empty, the dish is treated as a single-price product, as today. Not verified against a real response yet.

### BE-05 — Product customization

| | |
|---|---|
| Priority | P1 |
| Current behaviour | None. |
| Requested behaviour | Option groups attached to specific dishes: e.g. sauce (regular or sweet), crust (regular or garlic), extra toppings, optional extras. Required and optional groups with minimum and maximum selections, extra charges and availability. |
| Business justification | Customers choose sauce, crust and toppings when they order by phone; online ordering needs the same choices. |

Proposed schema:

```sql
-- database/migrations/005_options.sql  (proposed)
CREATE TABLE option_groups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,               -- "Sauce", "Crust", "Extra toppings"
  min_select INT NOT NULL DEFAULT 0,       -- 1 = required
  max_select INT NOT NULL DEFAULT 1
);

CREATE TABLE options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  group_id INT NOT NULL,
  name VARCHAR(60) NOT NULL,
  price_delta DECIMAL(10,2) NOT NULL DEFAULT 0,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  FOREIGN KEY (group_id) REFERENCES option_groups(id)
);

-- Which groups apply to which dish. Not every option applies to every product.
CREATE TABLE dish_option_groups (
  dish_id INT NOT NULL,
  group_id INT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (dish_id, group_id),
  FOREIGN KEY (dish_id) REFERENCES dishes(id),
  FOREIGN KEY (group_id) REFERENCES option_groups(id)
);

-- Optional: a topping that costs more on a larger size.
CREATE TABLE option_variant_prices (
  option_id INT NOT NULL,
  variant_id INT NOT NULL,
  price_delta DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (option_id, variant_id),
  FOREIGN KEY (option_id) REFERENCES options(id),
  FOREIGN KEY (variant_id) REFERENCES dish_variants(id)
);
```

Proposed addition to a menu row (illustrative values; a free choice such as sauce legitimately has `"price_delta": "0.00"`):

```json
{
  "id": 9,
  "name": "White Pizza",
  "option_groups": [
    {
      "id": 1,
      "name": "Sauce",
      "min_select": 1,
      "max_select": 1,
      "options": [
        { "id": 11, "name": "Regular sauce", "price_delta": "0.00", "is_available": 1, "is_default": true },
        { "id": 12, "name": "Sweet sauce", "price_delta": "0.00", "is_available": 1, "is_default": false }
      ]
    },
    {
      "id": 3,
      "name": "Extra toppings",
      "min_select": 0,
      "max_select": 5,
      "options": [
        { "id": 31, "name": "Example topping", "price_delta": "1.50", "is_available": 1, "is_default": false }
      ]
    }
  ]
}
```

| | |
|---|---|
| Affected endpoints | `GET /api/menu`, `GET /api/menu/:id`; ordering in BE-06 |
| Validation (server, at order time) | Each chosen option belongs to a group attached to that dish; selections per group within `min_select`–`max_select`; no option chosen twice; all options available. Price = variant price + sum of option deltas (variant-specific delta when present). |
| Error handling | `400` with codes `OPTION_NOT_ALLOWED`, `OPTION_UNAVAILABLE`, `SELECTION_COUNT`, naming the group. |
| Acceptance criteria | A dish without groups returns `"option_groups": []`. Invalid combinations are rejected with a specific code. Server price matches the documented formula. |
| Frontend dependencies | Customization panel and cart lines. Not needed for tickets 02–04. |
| Backward compatibility | Additive. |

Frontend status (ticket 02B): the frontend reads `option_groups` as shown above (`id`, `name`, `min_select`, `max_select`, and per option `id`, `name`, `price_delta`, `is_available`, `is_default`). A `min_select` of 1 or more marks a group as required; `max_select` of 1 renders a single choice, higher values render checkboxes up to the limit. Not verified against a real response yet.

**Open question — variant-specific option prices.** The `option_variant_prices` table above has no agreed response shape. Proposal (not implemented on either side): add an optional map to each option, keyed by variant id, for example `"price_delta_by_variant": { "32": "2.00", "33": "3.00" }`, with `price_delta` as the fallback. Until this is agreed, the frontend uses `price_delta` only, so a topping that costs more on a larger size would be under-priced in the preview. Server-side pricing at order time (BE-06) remains the source of truth.

### BE-06 — Order payload enhancement

| | |
|---|---|
| Priority | P1 |
| Current behaviour | `POST /api/orders` takes `customer_name` and `{dish_id, quantity}` lines. |
| Requested behaviour | Orders with variants, options, instructions, phone and pickup details, priced entirely on the server, with full snapshots. |
| Business justification | Needed for any real pickup ordering. |
| Recommendation | Add a **new proposed endpoint, `POST /api/v2/orders`**, and leave `POST /api/orders` unchanged until Assignment 1 is graded. The old endpoint can later call the same code with the default variant and no options. |

Proposed database changes:

```sql
-- database/migrations/006_order_details.sql  (proposed)
ALTER TABLE orders
  ADD COLUMN customer_phone VARCHAR(20) NULL,
  ADD COLUMN pickup_at DATETIME NULL,              -- stored in UTC
  ADD COLUMN notes VARCHAR(500) NULL,
  ADD COLUMN subtotal_amount DECIMAL(10,2) NULL,
  ADD COLUMN tax_amount DECIMAL(10,2) NULL;

ALTER TABLE order_items
  ADD COLUMN variant_id INT NULL,
  ADD COLUMN variant_name_snapshot VARCHAR(60) NULL,
  ADD COLUMN line_total DECIMAL(10,2) NULL,
  ADD COLUMN instructions VARCHAR(255) NULL;

CREATE TABLE order_item_options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_item_id INT NOT NULL,
  option_id INT NULL,
  group_name_snapshot VARCHAR(60) NOT NULL,
  option_name_snapshot VARCHAR(60) NOT NULL,
  price_delta DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE CASCADE
);
```

Proposed request, `POST /api/v2/orders`:

```json
{
  "customer_name": "Alex Doe",
  "customer_phone": "+17165550100",
  "pickup": { "type": "asap" },
  "notes": "Please cut into squares",
  "items": [
    {
      "dish_id": 9,
      "variant_id": 32,
      "option_ids": [12, 31],
      "quantity": 1,
      "instructions": "Well done"
    }
  ],
  "expected_total": "17.50"
}
```

`pickup` is `{"type": "asap"}` or `{"type": "scheduled", "at": "2026-12-30T18:30:00-05:00"}`.

Proposed response `201` (illustrative: Large 16.00 + sweet sauce 0.00 + topping 1.50 = 17.50; tax 0.00 until the rate is confirmed, see below):

```json
{
  "orderId": 42,
  "status": "pending",
  "currency": "USD",
  "subtotal_amount": "17.50",
  "tax_amount": "0.00",
  "total_amount": "17.50",
  "pickup_at": "2026-12-30T23:30:00Z",
  "items": [
    {
      "dish_id": 9,
      "dish_name_snapshot": "White Pizza",
      "variant_id": 32,
      "variant_name_snapshot": "Large 16-inch",
      "unit_price": "17.50",
      "quantity": 1,
      "line_total": "17.50",
      "options": [
        { "group_name_snapshot": "Sauce", "option_name_snapshot": "Sweet sauce", "price_delta": "0.00" },
        { "group_name_snapshot": "Extra toppings", "option_name_snapshot": "Example topping", "price_delta": "1.50" }
      ]
    }
  ]
}
```

| | |
|---|---|
| Validation | Name trimmed, 1–120 characters. Phone required for v2, normalized to E.164 (US numbers). Notes ≤ 500, instructions ≤ 255 characters. Quantity per line 1–20; at most 30 lines (limits configurable). `variant_id` required when the dish has more than one variant. Options validated as in BE-05. Pickup within opening hours and not in the past (BE-09). All prices from the database; client prices only used for the stale-price check (BE-07). |
| Tax | Do not hard-code a tax rate. Confirm with the owner whether tax is shown online and at what rate; keep `tax_amount` at 0 until then. |
| Error handling | As BE-07. |
| Acceptance criteria | A valid order stores one `orders` row, its `order_items` and `order_item_options` with snapshots, in one transaction. Changing a menu price later does not change the stored order. Invalid combinations or unavailable items create nothing. |
| Frontend dependencies | Commercial checkout (after Assignment 1). |
| Backward compatibility | New endpoint; the existing one is untouched. |

### BE-07 — Order reliability

| | |
|---|---|
| Priority | P1 (duplicate protection could be added to the existing endpoint sooner) |
| Current behaviour | Transaction and server pricing: good. No duplicate protection, no quantity limit, no name-length check, mixed error detail. Duplicate orders can occur without any customer action, because browsers may resend a POST whose connection failed (see the `POST /api/orders` observations). |
| Requested behaviour | Safe retries, consistent errors, explicit stale-price handling. |
| Business justification | A customer who taps twice on a slow connection must not get two pizzas. A price change during checkout must not charge an unseen amount. |

**Idempotency.** The client sends an `Idempotency-Key` header with a UUID per checkout attempt.

```sql
-- database/migrations/007_idempotency.sql  (proposed)
CREATE TABLE idempotency_keys (
  idem_key CHAR(36) PRIMARY KEY,
  request_hash CHAR(64) NOT NULL,
  order_id INT NULL,
  response_json JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

- Same key and same body: return the stored response, create nothing new.
- Same key, different body: `409`, code `IDEMPOTENCY_KEY_REUSED`.
- Keys can expire after 24 hours.

**Stale prices.** If `expected_total` (v2) differs from the server total, create nothing and return:

```json
{
  "error": "Prices have changed. Please review your order.",
  "code": "PRICE_CHANGED",
  "details": { "expected_total": "25.50", "current_total": "26.50", "currency": "USD" }
}
```

with status `409`.

**Consistent errors.** Keep the `error` string (current clients read it) and add `code` and optional `details`:

```json
{ "error": "White Pizza is currently sold out", "code": "DISH_UNAVAILABLE", "details": { "dish_id": 9 } }
```

| Code | Status | When |
|---|---|---|
| `VALIDATION_FAILED` | 400 | Missing or invalid fields; `details.fields` lists them |
| `NAME_TOO_LONG` | 400 | Name over 120 characters |
| `QUANTITY_OUT_OF_RANGE` | 400 | Quantity outside limits |
| `DISH_UNAVAILABLE` | 400 | Dish or variant sold out |
| `DISH_NOT_FOUND` | 404 | Unknown dish |
| `PRICE_CHANGED` | 409 | Stale prices |
| `IDEMPOTENCY_KEY_REUSED` | 409 | Key reused with a different body |
| `ORDERING_PAUSED` | 503 | Ordering paused or restaurant closed (BE-09) |
| `INTERNAL` | 500 | Anything unexpected; no internal detail in the message |

| | |
|---|---|
| Affected endpoints | `POST /api/v2/orders`; additive `code` field on all existing errors; optional `Idempotency-Key` on `POST /api/orders` |
| Acceptance criteria | Sending the same request twice with one key creates one order and returns the same `orderId` twice. A name of 121 characters returns 400, not 500. Errors always have `error` and `code`. |
| Frontend dependencies | Frontend ticket 04 already guards double clicks and never retries automatically; idempotency closes the remaining gap. |
| Backward compatibility | Additive. The header is optional on the existing endpoint. |

### BE-08 — Daily specials and deals

| | |
|---|---|
| Priority | P1 |
| Current behaviour | None. |
| Requested behaviour | Daily specials, combos and weekday promotions with start and end dates, shown only while active in restaurant-local time (America/New_York). |
| Business justification | The restaurant already advertises [daily specials](https://www.jessiespizzalockport.com/services-3). |
| Content rule | **Do not invent promotions.** Enter only offers the owner confirms. |

Proposed schema:

```sql
-- database/migrations/008_specials.sql  (proposed)
CREATE TABLE specials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  description VARCHAR(500) NULL,
  price DECIMAL(10,2) NULL,              -- NULL when the offer has no fixed price
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  days_of_week VARCHAR(20) NULL,         -- e.g. "1,2" = Mon, Tue; NULL = every day
  starts_on DATE NULL,
  ends_on DATE NULL,                     -- inclusive, restaurant-local date
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE special_items (
  special_id INT NOT NULL,
  dish_id INT NOT NULL,
  variant_id INT NULL,
  quantity INT NOT NULL DEFAULT 1,
  PRIMARY KEY (special_id, dish_id),
  FOREIGN KEY (special_id) REFERENCES specials(id),
  FOREIGN KEY (dish_id) REFERENCES dishes(id)
);
```

Proposed `GET /api/specials` (returns only offers active now in America/New_York):

```json
[
  {
    "id": 1,
    "title": "Offer title confirmed by the owner",
    "description": "Offer description confirmed by the owner",
    "price": null,
    "currency": "USD",
    "days_of_week": [1, 2],
    "starts_on": null,
    "ends_on": null,
    "items": [{ "dish_id": 9, "variant_id": 32, "quantity": 1 }]
  }
]
```

| | |
|---|---|
| Validation | `ends_on` ≥ `starts_on`; valid weekdays; referenced dishes exist. |
| Ordering | Display-only at first (customers call). Ordering a combo online needs pricing rules agreed with the owner. |
| Acceptance criteria | An offer outside its dates or weekdays is not returned. Date checks use America/New_York, including just before and after midnight. |
| Frontend dependencies | Specials section (ticket 10). |
| Backward compatibility | New endpoint. |

### BE-09 — Restaurant configuration

| | |
|---|---|
| Priority | P2 |
| Current behaviour | None in the backend. The frontend holds name, address, phone and hours in its own configuration file. |
| Requested behaviour | Centrally managed restaurant details, hours, holiday closures, an ordering pause, preparation time and pickup availability. |
| Business justification | Staff need to pause ordering or close for a holiday without a code change. The server must refuse orders when closed. |

Proposed schema:

```sql
-- database/migrations/009_restaurant.sql  (proposed)
CREATE TABLE restaurant_settings (
  id TINYINT PRIMARY KEY DEFAULT 1,
  name VARCHAR(120) NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  timezone VARCHAR(40) NOT NULL DEFAULT 'America/New_York',
  ordering_paused BOOLEAN NOT NULL DEFAULT FALSE,
  pickup_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  prep_minutes INT NOT NULL DEFAULT 20
);

CREATE TABLE opening_hours (
  day_of_week TINYINT NOT NULL,          -- 0 = Sunday
  opens_at TIME NOT NULL,
  closes_at TIME NOT NULL,
  PRIMARY KEY (day_of_week)
);

CREATE TABLE closures (
  closed_on DATE PRIMARY KEY,
  reason VARCHAR(120) NULL
);
```

Proposed `GET /api/restaurant`:

```json
{
  "name": "Jessie's Pizza",
  "address": "3986 Lockport Olcott Rd, Lockport, NY 14094",
  "phone": "+17164383900",
  "timezone": "America/New_York",
  "hours": [{ "day_of_week": 1, "opens_at": "11:00", "closes_at": "21:00" }],
  "closures": [],
  "ordering": { "paused": false, "pickup_enabled": true, "prep_minutes": 20, "open_now": true }
}
```

Address, phone and hours match the restaurant's website on 21 December 2026 and still need the owner's confirmation. `prep_minutes` is a placeholder.

| | |
|---|---|
| Validation | `closes_at` after `opens_at` (or explicit handling of closing after midnight); valid time zone; `prep_minutes` 0–180. |
| Error handling | Orders while closed or paused: `503`, code `ORDERING_PAUSED`. |
| Acceptance criteria | `open_now` is correct in America/New_York regardless of the server's own time zone. A closure date makes `open_now` false all day. |
| Frontend dependencies | Footer, hours and ordering availability. The frontend keeps its own copy until this exists. |
| Backward compatibility | New endpoint. |

### BE-10 — Production readiness

| | |
|---|---|
| Priority | P2, except the items marked **now** |
| Business justification | Before any public deployment, the menu and customer data must not be changeable or readable by strangers. |

| Area | Recommendation |
|---|---|
| Environment (**now**) | Working `.env.example` (BE-00); validate required variables at startup; `.env` in `.gitignore`. |
| Database connection | Add `DB_PORT`. For a hosted database enable TLS (`ssl` option in `mysql2`) with the provider's CA. Use a dedicated database user with only the privileges the API needs, not `root`. |
| CORS | Replace `cors()` with an allowlist from `CORS_ORIGINS` (e.g. `http://localhost:5173` in development). |
| Input validation | Validate every body field (types, lengths, ranges); JSON error handler for malformed bodies (BE-00); body size limit, e.g. `express.json({ limit: "20kb" })`. |
| Rate limiting | Limit `POST` order endpoints per IP (e.g. `express-rate-limit`). |
| Logging | Structured logs with a request ID, method, path, status and duration. Do not log customer names, phones or request bodies. |
| Error handling | Never return SQL errors or stack traces; the BE-07 error shape everywhere. |
| Backups | Scheduled `mysqldump` (or provider backups) with a tested restore. Back up before every migration. |
| API versioning | Keep `/api` stable; add `/api/v2/...` for breaking changes (BE-06). Record changes in this document. |
| Protected admin operations (**before any public deployment**) | `POST/PUT/DELETE /api/menu`, `GET /api/orders` and `PUT /api/orders/:id/status` are currently open to anyone. Until real authentication exists (BE-11), disable them outside local development or require a server-side secret header. Never put that secret in the frontend. |
| Tests | Replace the placeholder `npm test` with API tests (e.g. `node:test` with `supertest`) against a disposable database. |
| Security headers | e.g. `helmet`. |

Acceptance criteria: the API starts only with valid configuration; requests from origins not on the allowlist are refused; admin routes are unreachable in a production configuration; a restore from backup has been rehearsed.

### BE-11 — Future commercial features

Future recommendations only. **None of them is a prerequisite for the Assignment 1 submission.** The admin frontend stays "Coming soon".

| Feature | Notes |
|---|---|
| Secure admin authentication | Staff accounts, hashed passwords or an identity provider, session or token checks on every admin route, audit log of changes. |
| Kitchen order management | Live incoming queue with an audible or visible alert. |
| Order acceptance and rejection | Statuses such as `received → accepted → ready → collected`, plus `rejected`. Show "Accepted" to the customer only after staff acknowledge. |
| Payment gateway | Hosted checkout (e.g. Stripe Checkout), server-confirmed payment webhooks, refunds. Keep payment status separate from preparation status. |
| POS integration | First check whether the restaurant's POS already offers online ordering; it may replace custom ordering. |
| Customer notifications | SMS or email for confirmation and ready-for-pickup. |
| Delivery management | Only if the restaurant wants delivery: zones, fees, minimums. |
| Catering inquiries | The restaurant currently asks customers to call ahead. No form until there is a staffed inbox. |

---

## 5. Implementation priority

### Phases

| Phase | Tickets | Blocks frontend? |
|---|---|---|
| **P0 — Immediate integration** | BE-00 working local API; BE-01 menu data; BE-02 currency; descriptions (already present; BE-01 fills them); BE-03 images; availability (already present; BE-01 adds `is_listed`) | **BE-00 blocks all live verification.** BE-01 to BE-03 do not block frontend development: the frontend works with the current fields and adds the new ones when they appear. |
| **P1 — Enhanced ordering** | BE-04 variants; BE-05 options; BE-06 order payload; BE-07 reliability; BE-08 specials | Blocks only the commercial ordering features. Not needed for Assignment 1. |
| **P2 — Commercial launch** | BE-09 restaurant configuration; BE-10 production infrastructure; BE-11 administration, payments, POS, operations | Blocks public launch, not development. |

### Can proceed independently

- Frontend tickets 02–04 (menu, cart, checkout) use the existing endpoints and can be built and unit-tested now.
- All backend P0 and P1 work, as long as it is additive.

### Recommended sequence (minimizes breaking changes)

1. **BE-00** — make the API run locally. Today.
2. Run frontend acceptance tests 01–09 together against a disposable database, before 23 December.
3. **Freeze** the shapes of `GET /api/menu` and `POST /api/orders` until Assignment 1 is graded.
4. **BE-10 (now items)** — `.gitignore`, environment validation, JSON error handler. No contract change.
5. **BE-02 schema**, then **BE-03 schema** — additive columns, defaults keep current behaviour.
6. **BE-01** — migrations, then approved menu data in USD. Agree the switch date with Hassan; update acceptance-test totals together.
7. **BE-07** — error `code` field and idempotency on the existing endpoint.
8. **BE-04**, then **BE-05** — menu shape grows; old fields stay.
9. **BE-06** — `POST /api/v2/orders`.
10. **BE-08**, **BE-09**, the rest of **BE-10**, then **BE-11** as the commercial project requires.

---

## 6. Backend handoff checklist

Safeer: tick each item as it is done and fill in the reference and evidence. Edit this file in a pull request to this repository, or send Hassan the details and he will update it.

| Item | Done | Backend commit / PR | Evidence |
|---|---|---|---|
| BE-00 API starts locally from documented steps | [ ] | | |
| BE-00 `.env.example` has working values; `.env` ignored | [ ] | | |
| BE-00 JSON errors for malformed bodies and unknown routes | [ ] | | |
| Customer name over 120 characters returns 400 | [ ] | | |
| Acceptance tests 01–09 run together on a disposable database | [ ] | | |
| BE-01 migration framework (`database/migrations/`) | [ ] | | |
| BE-01 categories and `is_listed` | [ ] | | |
| BE-01 approved Jessie's Pizza menu loaded | [ ] | | |
| BE-02 `currency` on dishes and orders; cents arithmetic | [ ] | | |
| BE-03 `image_url` and `image_alt`; static image serving | [ ] | | |
| BE-04 variants | [ ] | | |
| BE-05 option groups | [ ] | | |
| BE-06 `POST /api/v2/orders` | [ ] | | |
| BE-07 error codes | [ ] | | |
| BE-07 idempotency keys | [ ] | | |
| BE-08 specials | [ ] | | |
| BE-09 restaurant configuration | [ ] | | |
| BE-10 CORS allowlist, rate limiting, logging | [ ] | | |
| BE-10 admin routes protected or disabled outside development | [ ] | | |
| BE-10 backups and a tested restore | [ ] | | |

### For every change, please send

1. **Endpoint contract:** method, path, request and response JSON exactly as implemented, every status code, and what changed from before. Mark anything not yet deployed.
2. **Schema changes:** the migration file name and its SQL.
3. **Migration instructions:** commands to run, whether a backup is needed first, how to roll back, and whether existing orders are affected.
4. **Testing evidence:** the command used and its real output (e.g. a `curl -i` request and response from a local run with synthetic data). Remove passwords, tokens and real customer data.
5. **Backward compatibility:** whether the current frontend keeps working unchanged.

Until evidence is recorded, the frontend treats an item as unverified.
