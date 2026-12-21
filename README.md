# Jessie's Pizza

Concept website for Jessie's Pizza, Lockport, NY. It is not the restaurant's official site and has not been approved for publication.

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
