# MediFlow — Patient Appointment & Admission Portal (demo)

A **client-facing demo prototype** of a hospital patient portal. Static site, no backend.

- **Stack:** HTML + Tailwind (CLI build) + vanilla JavaScript ES modules + `localStorage`.
- **No backend, no database, no auth.** All state lives in the browser behind a single store module.
- **Roles are switched, not logged in** — a role switcher in the topbar re-renders the app as any of the five personas (Patient, Reception, Doctor, Ward, Admin).
- **Runs offline.** Fonts are self-hosted; ES-module source is bundled to one classic script so it works straight from the folder over `file://` with no server.

> ⚠️ **Demo data only — no real patients.** There is no security model here: no auth, no access control, no encryption. This build is for a sales demo and must never be used with real patient data.

## Develop

```bash
npm install
npm run dev      # Tailwind --watch + esbuild --watch (rebuilds assets/app.css and assets/app.js)
```

Serve the folder any way you like while developing (e.g. `npx serve .`) or just open `index.html`.

## Build (what you ship / demo)

```bash
npm run build    # minified assets/app.css + assets/app.js
```

Then either deploy the folder to any static host (Vercel / Netlify — drag the folder in), **or** open `index.html` directly. Both work offline.

## Layout

```
index.html            app shell (loads assets/app.css + assets/app.js)
tailwind.config.js    design tokens (neutrals + one hue per appointment status)
src/input.css         Tailwind source + component primitives (.btn/.card/.badge/…)
assets/               built app.css + app.js  (generated)
fonts/                self-hosted woff2 (IBM Plex Sans, Space Grotesk)
js/
  main.js             boot: builds the shell, wires chrome + router
  router.js           hash routing + 180ms view transition
  session.js          the active demo role (persisted)
  nav.js              the five personas + their navigation (single source of truth)
  ui.js               el/modal/toast/skeleton/fmtDate/animateCount
  icons.js            inline SVG icons
  layout/             sidebar, topbar, role-switcher
  views/              per-screen views (placeholder for now)
DATA_MODEL.js         the shape of the localStorage data (documentation)
tracking.md           the build board — one task at a time
```
