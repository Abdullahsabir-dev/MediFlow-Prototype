# CLAUDE.md — MediFlow Patient Appointment Portal

## What this is
A **client-facing demo prototype** of a hospital patient appointment & admission portal. It will be screen-shared in a sales meeting. The client has not signed yet. It must feel like a real product: a complete patient journey end to end, state that persists as you move between roles, and a UI that does not look like a template.

**No backend. No framework. No build step for JS.** Static HTML + Tailwind + vanilla JS. It opens with a double-click and runs offline.

**Optimise for:** completeness of the story, believable data, visual polish, motion that feels intentional, zero dead ends, zero crashes during a demo.
**Do not optimise for:** persistence beyond one browser, security, scale, tests, edge cases nobody will click.

## Non-goals (say no to these)
- Any server, API, or database. Ever. If you feel the urge to `fetch()`, stop.
- React, Vue, Alpine, or any framework. Vanilla JS modules only.
- Real authentication. The demo uses a **role switcher** in the topbar.
- Payments, billing, insurance, lab orders.
- Tests, CI, TypeScript.
- Mobile-first. Desktop web is the target — but nothing may visibly break down to 1024px.

## Stack
- **HTML5**, one shell page (`index.html`) with **hash routing** (`#/patient/book`)
- **Tailwind CSS** built with the standalone CLI into `dist/styles.css` — **not the Play CDN.** The demo must work with no internet in the meeting room. `npm run dev` runs Tailwind in watch mode.
- **Vanilla JS ES modules.** Each view is a module exporting `render(params) -> HTMLElement`.
- **localStorage** as the database, via a single store module. No other dependency.
- Icons: inline SVG sprite (`assets/icons.svg`). No icon library.
- Charts on the admin page: hand-rolled SVG. No Chart.js.

## Architecture
```
index.html            shell only: <head>, sidebar mount, topbar mount, <main id="view">
dist/styles.css       tailwind output (generated)
src/input.css         tailwind entry + @layer components for our primitives
js/
  main.js             boots the app, mounts shell, starts router
  router.js           hash router: route table -> view module -> render into #view
  store.js            THE DATABASE. localStorage-backed. read/write/subscribe/reset
  seed.js             the demo dataset (see DATA_MODEL.js)
  state-machine.js    allowed appointment transitions + transition() that logs events
  ui.js               tiny helpers: el(), badge(), modal(), toast(), skeleton(), fmtDate()
  components/
    sidebar.js  topbar.js  role-switcher.js  status-badge.js
    journey-timeline.js  slot-picker.js  bed-board.js  queue-list.js
  views/
    patient-home.js  patient-book.js  patient-appointments.js  patient-detail.js
    reception-register.js  reception-appointments.js
    doctor-queue.js  doctor-consultation.js
    ward-beds.js  ward-admissions.js
    admin-dashboard.js  admin-doctors.js
assets/icons.svg
```

## The store is the whole trick
`js/store.js` is the only place that touches localStorage. Everything else calls it.

- Key: `mediflow.db.v1`. Value: one JSON object shaped like `DATA_MODEL.js`.
- On boot: if the key is missing or `seed.js` version has changed, **seed it**.
- `store.get(collection)`, `store.find(collection, id)`, `store.insert()`, `store.update()`.
- `store.subscribe(fn)` — every write notifies subscribers, and the current view re-renders. This is what makes a booking in one role show up instantly in another.
- `store.reset()` — wipe and re-seed. Wire it to a **Reset demo** button in the topbar. You will use this before the client meeting and possibly during it.
- **Never** read or write `localStorage` outside this module.

## The five personas (role switcher)
| Role | Sees |
|---|---|
| **Patient** | Own profile, book appointment, appointment timeline, visit history |
| **Receptionist** | Register patient, all appointments, check-in |
| **Doctor** | Today's queue, patient chart, write consultation, admit |
| **Ward Manager** | Bed board, occupancy, admissions, discharge |
| **Admin** | KPIs, doctors, departments, schedules |

Switching role instantly re-renders the sidebar and the app as that user. No login screen. Make the switch smooth and obvious — it is the single most impressive gesture in the demo.

## The golden flow (this is what gets demoed — it must never break)
1. **Register** — Receptionist registers a walk-in: demographics, phone, blood group, allergies, emergency contact → MRN auto-generated (`MF-2026-00042`).
2. **Book** — Department → its doctors load → doctor's real free slots load (weekly availability minus already-booked appointments) → pick slot → appointment created, status `scheduled`, token number issued.
3. **Confirm** — Token card: doctor, department, room, date, time, token number.
4. **Check in** — Receptionist marks arrival → `checked_in`. Patient joins the doctor's live queue.
5. **Consult** — Doctor calls the patient (`in_consultation`), records vitals, diagnosis, prescription rows, notes → **Complete visit** or **Admit**.
6. **Admit** — Pick ward → only free beds shown → assign bed → bed turns `occupied`, occupancy % on the bed board moves in front of the client's eyes.
7. **Discharge** — Ward manager discharges → bed freed, discharge summary, lifecycle closes.
8. **Trace** — Every transition appends to `appointmentEvents`. The patient timeline renders straight from it.

## Status machine (enforce it in `state-machine.js`; never let a view jump states)
`scheduled → checked_in → in_consultation → completed`
Branches: `→ admitted → discharged` (from `in_consultation`); `cancelled` / `no_show` (from `scheduled` or `checked_in`).
Every transition appends `{appointmentId, from, to, actorRole, actorName, note, at}` to `appointmentEvents`. Views never set `status` directly — they call `transition()`.

## Design direction
The client has already rejected templated proposals. Do **not** ship the default AI look (cream + serif + terracotta, or near-black + acid green). Make deliberate choices and put them in `tailwind.config.js` as tokens — no arbitrary hex values scattered in class names.

- **Feel:** clinical calm, not "startup dashboard". A well-run private hospital: quiet, dense with information, trustworthy. Hairline borders, generous whitespace, restrained colour.
- **Colour carries meaning, not decoration.** Status hues are the only saturated colours in the product — one hue per status, identical in the badge, the timeline dot, and the bed board. Everything else is neutral. A client should be able to read the bed board from across the room.
- **Type:** two faces chosen deliberately. Numerals are everywhere — MRNs, tokens, bed IDs, times — so use tabular figures and let columns align.
- **Signature element:** the **patient journey timeline**. Vertical rail, one node per event, actor + timestamp + note, animating in as it renders. Spend the effort here. Keep everything around it quiet.

## Interactivity (the client will judge the app on this)
This is where a static demo either sings or dies. Budget real time for it.

- **Route transitions:** views fade/slide in ~180ms. No white flash between screens, ever.
- **Optimistic feel:** every action gives feedback inside 100ms — button press state, then a toast (`Bed A-04 assigned`).
- **The moments that must feel physical:**
  - Slot picker: booked slots visibly struck out; selecting a slot animates it.
  - Check-in: the patient's row *moves* from the appointments list into the doctor's queue.
  - Admit: the bed tile flips from free to occupied, the occupancy ring redraws.
  - Timeline: a new event node draws in when a status changes.
- **Counters animate** to their value (KPI cards, occupancy %). Cheap, and it reads as "live".
- **Skeletons, never spinners.** Fake a 250–400ms load on first paint of a list — it makes the app feel like it's talking to a server, and the client reads it as real.
- **Empty states** are one plain line plus the action button. Never "No data found".
- Respect `prefers-reduced-motion`. Every interactive element has a visible keyboard focus ring.
- Restraint: motion must serve the story. If an animation doesn't help the client understand what just happened, cut it.

## Copy rules
Active voice, sentence case. Buttons name the outcome — "Assign bed", not "Submit". The button that says "Admit patient" produces a toast that says "Patient admitted". Errors say what happened and what to do.

## Rules for you (Claude Code)
- Read `tracking.md` at the start of every session. Update it at the end of every task. It is our shared memory.
- One task at a time: build → open in browser → verify by hand → tick the box → report → stop.
- Never invent a collection or field. If you need one, ask, and update `DATA_MODEL.js`.
- Never leave a dead button or a `TODO` on a demo screen. If a screen isn't finished, don't route to it.
- Keep view modules under ~200 lines. Extract to `js/components/` before they grow.
- Every list needs: skeleton, empty state, and something to click.
- After each phase, tell me exactly what to click to demo it.