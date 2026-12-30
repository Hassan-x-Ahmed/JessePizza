# Jessie's Pizza

Concept website for Jessie's Pizza, Lockport, NY. It is not the restaurant's official site and has not been approved for publication.

## Run both portals locally

Hassan's storefront and Nida's adapted [admin components](https://github.com/Syedsafeeruddin/pizza-foodhub-app/tree/4c09614d3589be3e4aa1cd1013e4a48d96c78fbf/client/src/components/admin) share one React app. The `server` and `database` folders are a snapshot of [Safeer's project](https://github.com/Syedsafeeruddin/pizza-foodhub-app/tree/4c09614d3589be3e4aa1cd1013e4a48d96c78fbf). Changes in that repository do not automatically update this copy.

1. Install the frontend with `npm ci` and the server with `npm ci --prefix server` from this folder.
2. Start MySQL. Use an existing development database called `foodhub`. Only on a fresh, disposable MySQL instance, import `database/database.sql` to create it. The script **drops existing tables**.
3. If `server/.env` is missing, copy `server/.env.example` to `server/.env` and set your local MySQL credentials. Do not put them in the React environment.
4. Run `npm start --prefix server` in one terminal. If Safeer's current API is already running on port 4000, use it instead. Check [health](http://localhost:4000/api/health) and [menu](http://localhost:4000/api/menu).
5. Run `npm run dev` in a second terminal and open the Vite URL. Use **Admin** in the green strip and **Back to shop** to switch views. The cart stays in memory and the menu reloads.

### Admin login

With MySQL running and server/.env configured, run `npm run create-admin --prefix server` once from the project root. Press Enter for admin or choose another username. Enter a memorable passphrase of 15–256 characters twice. Nothing appears while you type passwords. The command needs MySQL permission to create the table, read accounts and insert records. It preserves dishes and orders. To change an existing password, run the same command, choose the same name, type y and enter the current password before choosing a new one. This also requires UPDATE permission.

Restart Express and open Admin or #admin. Sign in with the username (default admin) and your chosen password. Express checks the salted scrypt hash from MySQL. Sessions last up to 30 minutes. Log out before leaving. Returning to the shop or refreshing also clears the browser login. Keep the API local or behind HTTPS. A classroom tunnel password is separate from the dashboard login.

The offline npm run demo preview uses admin / demo with temporary data only. It cannot access MySQL.

For the class demo, add a dish, check it in the shop, edit its price, mark it sold out and then delete it. Dishes referenced by orders are protected from deletion. Place a test order for another dish, verify the saved rows in MySQL and check **Orders** for the same number and total. Click its status to switch between pending and delivered.

Run `npm test` and `npm test --prefix server` for automated checks. They use simulated responses and database connections.

## Preview without MySQL

From the project root, install dependencies with `npm ci` once. Run `npm run demo` and open the local URL Vite prints (normally http://127.0.0.1:5182/).

Open [Admin](http://127.0.0.1:5182/#admin) or [the menu](http://127.0.0.1:5182/#menu). The preview starts with eight dishes and three sample orders. Edit a dish, switch back to the shop, and place an order with a sample name. Check Admin → Orders for the new receipt. Both views use temporary data in the Vite process. Restarting the preview resets everything. No database or Express server is required. Phone and restaurant links are real. Stop the preview with Ctrl+C.

For the real API, use `npm run dev`. This never falls back to sample data. Keep the preview separate from live verification.

## Setup

Needs Node 22.22.2+, 24.15+ or 26+.

```
npm install
npm run dev
```

To point at a different backend, copy `.env.example` to `.env` and edit `VITE_API_URL`. Never put credentials in `VITE_` variables: they are visible in the browser.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run test` | Run the tests once |
