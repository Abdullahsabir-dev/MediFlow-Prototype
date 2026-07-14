# tracking.md — MediFlow build board

**Stack:** static HTML + Tailwind (CLI build) + vanilla JS modules + localStorage. No backend.
**Status:** Phase 6 complete — wards, beds, admission & discharge built and verified. Golden flow now runs Register → … → Admit → Discharge end to end.
**Demo date:** _fill in_
**Rule:** one task at a time, top to bottom. Tick the box, log the session, stop.

---

## Phase 0 — Shell & design system
- [x] Folder structure per CLAUDE.md; `package.json` with `dev` (tailwind --watch + esbuild --watch) and `build` scripts
- [x] `tailwind.config.js` — design tokens: neutrals, one hue per status, type scale, tabular numerals. No arbitrary hex in markup.
- [x] `src/input.css` — `@layer components` primitives: `.btn`, `.card`, `.badge`, `.input`, `.table`, `.skeleton`
- [x] `js/ui.js` — `el()`, `modal()`, `toast()`, `skeleton()`, `fmtDate()`, `animateCount()`
- [x] `index.html` shell + `js/router.js` (hash routing, 180ms view transition, no white flash)
- [x] Sidebar + topbar + **role switcher** + **Reset demo** button
- **Demo checkpoint:** flip through all 5 roles, sidebar changes, transitions are smooth, no data yet ✅

> **Design decision (locked):** "Monochrome chart — colour only where it means something." Whole chrome is greyscale on cool paper (`canvas #F4F6F8`, `ink #14181F`, slate `primary #1C2A34`); the only saturated colour in the app is appointment status (one hue each, in `tailwind.config.js`). Type: Space Grotesk (headings/display numerals) + IBM Plex Sans (UI, tabular figures). Both self-hosted in `/fonts`.
>
> **Build note:** `file://` blocks ES modules *and* the History API (origin "null"). So: ES-module source → esbuild bundles to one classic `assets/app.js`; router redirects via `location.replace`, never `history.*`. Runs offline from the folder. Persona identities: fixed (Phase 1). Facility: single.

## Phase 1 — The store
- [x] `DATA_MODEL.js` locked (collections + field shapes) — unchanged, single facility
- [x] `js/seed.js` — 6 departments, 12 doctors (PK + international names, rooms, fees, weekly availability), 4 wards / 40 beds, 25 patients, ~90 appointments across −30d / **today** / +14d, realistic status mix. Generated **relative to today** with a fixed PRNG (evergreen + identical on every reset). Today is rich: demo doctor doc_01 has a live 10-patient queue.
- [x] `js/store.js` — localStorage-backed: `get/find/where/insert/update/remove/subscribe/reset`, seeds on first boot, versioned key `mf.db.v1`
- [x] `js/state-machine.js` — allowed transitions + `transition()` that stamps timestamps and appends to `appointmentEvents`
- [x] Wire **Reset demo** to `store.reset()` + toast; `window.MF` exposed for the console
- **Demo checkpoint:** in the console, book something, reload the page, it's still there ✅ (verified via Node harness: insert → persist → reload round-trip)

> **Phase 1 verification:** 40-assertion Node harness on the bundled data layer — seed counts, token uniqueness per doctor/day, event-trail↔status consistency, bed occupancy = current admissions (16), consultations/admissions only where valid, today richness, demo-patient full admit→discharge timeline, store CRUD, illegal-transition rejection, persistence round-trip, and reset restore. Caught + fixed a real bug: `buildSeed()` was returning shared module-level arrays by reference (broke Reset + doubled occupancy) — now clones per call.

## Phase 2 — Patient intake (Receptionist)
- [x] Register Patient form — demographics, contact, blood group, allergies, emergency contact; inline validation (blur + submit)
- [x] MRN auto-generation (`MF-2026-000NN`), shown on success with a toast; routes to the new patient
- [x] Patient list + live search by name / MRN / phone (loading skeleton + empty state)
- [x] Patient detail: profile card + visit history (status badges)
- **Demo checkpoint:** register a patient live, find them by MRN a second later ✅

> **New foundations:** `js/services/{patients,appointments}.js` (views never touch the store directly), `js/components/form.js` (field + validators), `js/components/status-badge.js` (one hue per status — Phase 4 item, built early), and a **routing upgrade**: `js/routes.js` route table + params (`#/reception/patients/:id`); detail routes light their parent nav item. Added a **Patients** entry to the Reception sidebar.

## Phase 3 — Booking (the centrepiece)
- [x] Department grid → picking one loads its doctors (stepper: Department → Doctor → Time)
- [x] Doctor card: initials avatar, specialisation, room, fee, next available slot
- [x] **SlotPicker** — real slots from weekly availability minus booked minus past; booked slots struck out + unclickable; day bar; selection animates
- [x] Create appointment → `scheduled`, token number issued (+ initial `scheduled` event)
- [x] Confirmation: token card (patient, doctor, department, room, date, time, token) with an entrance animation
- **Demo checkpoint:** book two appointments for the same doctor — the second slot dies in front of the client ✅

> **Booking foundations:** `services/{departments,doctors,booking}.js` (slot derivation + `book()`), `components/slot-picker.js`, `views/booking/book-appointment.js` (4-step wizard). Entry points: **Patient → Book appointment** (books for the fixed demo patient) and **Reception → patient detail → Book appointment** (`#/reception/patients/:id/book`). Seed now pre-books a scatter on the bookable doctors' upcoming days so the picker always shows a booked/open mix (~126 appts total). Added 6 department icons + `.slot` styles.

## Phase 4 — Journey timeline (the signature)
- [x] `journey-timeline.js` — vertical rail from `appointmentEvents`, one hue per node, staggered draw-in, current node haloed
- [x] `status-badge.js` — one hue per status, used identically everywhere (built in Phase 2)
- [x] Patient → My appointments (upcoming / past tabs, cards → detail)
- [x] Patient → Appointment detail with the live timeline (+ consultation & admission cards when present)
- **Demo checkpoint:** this is the screen you linger on with the client ✅

> **Also:** shared `views/appointment-detail.js` reused by Patient (`#/patient/appointments/:id`) and Reception (`#/reception/appointments/:id`, reached by clicking a visit-history row). `appointments` service gained `consultation()` + `admission()` (ward/bed joined).

## Phase 5 — Check-in & doctor queue
- [x] Reception: today's appointments, **Check in** → `checked_in`; the row animates out of the list (+ Appointments overview screen)
- [x] Doctor: live queue for today, ordered by token (with/waiting split, "seen today" counter)
- [x] **Call patient** → `in_consultation` (navigates to the consultation)
- [x] Consultation form: vitals, symptoms, diagnosis (required), prescription rows (add/remove), notes, follow-up date
- [x] **Complete visit** → `completed` (writes consultation record). **Admit patient** deferred to Phase 6 (bed assignment lives there — no dead button now)
- **Demo checkpoint:** check in as reception → switch role to doctor → the patient is already in the queue ✅

> **Also:** `appointments` service gained `today/scheduledToday/queueFor/rosterFor` + lifecycle actions `checkIn/callPatient/complete`. New screens: reception Check-in + Appointments, doctor Queue + Patients (roster) + Consultation; routes `#/doctor/consult/:id`, `#/doctor/appointments/:id`. Doctor persona bound to demo doctor `doc_01`.

## Phase 6 — Wards, beds, admission
- [x] **BedBoard** — grid of bed tiles, colour-coded free / occupied / cleaning; readable across a room (occupied = admitted hue, the only saturated colour; rest stay quiet)
- [x] Ward occupancy ring per ward, animated (hand-rolled SVG donut, `occupancy-ring.js`)
- [x] Admit flow: ward → free beds only → assign → bed occupied, admission created, `in_consultation → admitted`, toast — triggered from the doctor consultation (`admit-dialog.js`)
- [x] Admissions list: patient, ward, bed, doctor, admitted at, days in (dense table, Discharge per row, row animates out)
- [x] Discharge → bed freed, discharge summary, `admitted → discharged`; on the bed board the tile flips free + the ring redraws live
- **Demo checkpoint:** admit a patient (doctor) → switch to Ward → discharge from the board and watch the tile flip + ring redraw ✅

> **Also:** `services/wards.js` (occupancy, currentAdmissions, `admit()`, `discharge()`); components `occupancy-ring.js`, `bed-board.js`, `admit-dialog.js`, `discharge-dialog.js`. `appointments.recordConsultation()` writes the consult record on the admit branch (so admitted visits still show a consultation card). Consultation screen now has both **Admit patient** and **Complete visit** (no dead button). Routes `#/ward/beds`, `#/ward/admissions` wired. Added `stroke` to the Tailwind status safelist for the ring arc. Build clean (98.1kb); 27-assertion data-layer harness (admit/discharge round-trips, illegal-transition guard, persistence, reset) + 12-assertion jsdom render smoke both pass; all prior suites unaffected.

## Phase 7 — Admin dashboard
- [ ] KPI cards with animated counters: appointments today, patients waiting, bed occupancy, no-show rate
- [ ] Appointments-per-day chart, last 30 days (hand-rolled SVG)
- [ ] Department load chart
- [ ] Doctors table + weekly availability grid
- **Demo checkpoint:** the slide the client's boss will ask for

## Phase 8 — Demo hardening
- [ ] Audit every screen: skeleton, empty state, no dead buttons
- [ ] `prefers-reduced-motion` respected; keyboard focus visible everywhere
- [ ] Nothing breaks at 1024px
- [ ] "Demo data — no real patients" badge in the footer
- [ ] Deploy to Vercel/Netlify (drag the folder in) **and** confirm it runs offline from `file://` as a backup
- [ ] `DEMO_SCRIPT.md` — the exact 8-minute click path, in order
- [ ] Run the script twice, cold, after a Reset. No crashes.

---

## Session log
| Date | What changed | Next up |
|---|---|---|
| 2026-07-14 | Phase 0: scaffold, design tokens, `input.css` primitives, `ui.js`, hash router w/ 180ms transition, sidebar + topbar + role switcher + Reset. Self-hosted fonts. esbuild bundle for `file://`. Build clean; 18-assertion jsdom smoke test passes (boot, role flip, nav, reset) incl. from `file://` origin. | Phase 1 — the store (seed.js, store.js, state-machine.js) |
| 2026-07-14 | Phase 1: `state-machine.js` (transitions + `transition()`), `seed.js` (evergreen deterministic dataset — 6 dept / 12 doc / 40 bed / 25 pat / ~90 appt + events + consultations + admissions), `store.js` (localStorage CRUD + subscribe + reset). Reset wired to `store.reset()`; `window.MF` exposed. Build clean (33.2kb); 40-assertion data-layer harness + boot smoke both pass. Fixed a reference-sharing bug in `buildSeed`. | Phase 2 — patient intake (Register patient, MRN, patient list + search, patient detail) |
| 2026-07-14 | Phase 2: services layer (`patients`, `appointments`), `form.js` + `status-badge.js`, router upgraded to param routes (`routes.js`). Reception screens: Register (inline validation + auto MRN), Patients list (live search, skeleton, empty state), Patient detail (profile + visit history). Build clean (46.4kb); 16-assertion Phase 2 test + boot smoke both pass. | Phase 3 — booking centrepiece (department grid → doctors → SlotPicker → confirmation) |
| 2026-07-14 | Phase 3: booking services (`departments`/`doctors`/`booking` with real slot derivation), `slot-picker.js`, booking wizard view + confirmation token card. Entry from Patient nav and Reception patient detail. Seed pre-books upcoming days (~126 appts). Build clean (57.4kb); 15-assertion Phase 3 test passes (incl. "second slot dies"); data-layer + boot + Phase 2 suites green. | Phase 4 — journey timeline (the signature): `journey-timeline.js`, patient My appointments, appointment detail with live timeline |
| 2026-07-14 | Phase 4: `journey-timeline.js` (staggered draw-in rail from `appointmentEvents`), `my-appointments.js` (upcoming/past), shared `appointment-detail.js` (summary + timeline + consultation + admission), wired to Patient nav & Reception visit rows. Build clean (~63kb); 11-assertion Phase 4 test passes (one node per event across a full admit→discharge); boot + Phase 2/3 suites green. | Phase 5 — check-in & doctor queue (reception check-in, doctor queue, call patient, consultation form) |
| 2026-07-14 | Phase 5: reception Check-in (row animates out) + Appointments overview; doctor Queue (call patient) + Patients roster + Consultation form (vitals, dynamic Rx rows, required diagnosis, Complete). `appointments` service actions checkIn/callPatient/complete. Build clean (80.5kb); 17-assertion Phase 5 test passes (check-in → queue → call → complete); all prior suites green. | Phase 6 — wards, beds, admission (BedBoard, occupancy rings, admit flow from consultation, discharge) |
| 2026-07-14 | Patient Overview built (`views/patient/overview.js`, route `#/patient`) — greeting, next-appointment card with a mini status stepper, quick stats, recent visits, health snapshot. Replaces the last patient placeholder. Build clean; 7-assertion check passes. | Phase 6 — wards, beds, admission |
| 2026-07-14 | Phase 6: `services/wards.js` + components `occupancy-ring` / `bed-board` / `admit-dialog` / `discharge-dialog`; ward views Bed board (occupied=admitted hue, animated rings, click-to-discharge with live tile-flip + ring redraw) and Admissions (dense table, discharge row animates out). Admit wired into the doctor consultation (ward → free beds only → assign; also records the consultation). `appointments.recordConsultation()` added; `stroke` added to Tailwind status safelist. Build clean (98.1kb); 27-assertion data harness + 12-assertion jsdom smoke both green. | Phase 7 — admin dashboard (KPI counters, per-day + department charts, doctors table) |

## Open questions for Abdullah
- [ ] Demo date + length of the client's slot
- [ ] Single facility, or multi-branch? (changes the data model — decide before Phase 1)
- [ ] Does the client care about billing at all, even as a stub screen?

## Parking lot (mention to the client, don't build)
- SMS / WhatsApp appointment reminders
- Lab orders & reports
- Billing + insurance
- Patient mobile app
- Real auth, roles, permissions
- Real database (this demo is localStorage — say so if they ask, and pitch the real build)