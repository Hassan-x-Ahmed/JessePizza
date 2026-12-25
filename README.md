# Jessie's Pizza

Concept website for Jessie's Pizza, Lockport, NY. It is not the restaurant's official site and has not been approved for publication.

## Preview without MySQL

From the project root, install dependencies with `npm ci` once. Run `npm run demo` and open the local URL Vite prints (normally http://127.0.0.1:5182/).

The development preview uses eight sample dishes with PKR prices. Use a sample name to test checkout. It returns a temporary receipt and stores no orders. The page also contains real telephone and external restaurant links. Stop the preview with Ctrl+C.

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
