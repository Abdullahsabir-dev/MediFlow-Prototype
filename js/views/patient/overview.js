// Patient → Overview. The patient's landing page: next appointment (with a mini
// status stepper), quick stats, recent visits, and a health snapshot.
import { el, icon, fmtDate, fmtTime, fmtWeekday, age } from "../../ui.js";
import { statusBadge, statusToken } from "../../components/status-badge.js";
import * as patientsSvc from "../../services/patients.js";
import * as appointments from "../../services/appointments.js";

const ACTIVE = new Set(["scheduled", "checked_in", "in_consultation", "admitted"]);
const firstName = (n) => (n || "").split(/\s+/)[0];

function stat(value, label) {
  return el("div", { class: "card p-4" }, el("div", { class: "text-2xl font-display font-bold tabular-nums" }, String(value)), el("div", { class: "text-2xs text-muted mt-0.5" }, label));
}

function miniStepper(status) {
  const stages = [["scheduled", "Scheduled"], ["checked_in", "Checked in"], ["in_consultation", "In consultation"], ["completed", "Done"]];
  let idx = stages.findIndex((s) => s[0] === status);
  if (idx === -1) idx = status === "admitted" || status === "discharged" ? 3 : 0;
  const k = statusToken(status);

  const dots = el(
    "div",
    { class: "flex items-center" },
    stages.flatMap((s, i) => {
      const on = i <= idx;
      const parts = [el("span", { class: `w-2.5 h-2.5 rounded-full shrink-0 ${on ? `bg-status-${k}` : "bg-hairline"}` })];
      if (i < stages.length - 1) parts.push(el("span", { class: `h-px flex-1 mx-1.5 ${i < idx ? `bg-status-${k}` : "bg-hairline"}` }));
      return parts;
    })
  );
  const labels = el("div", { class: "flex justify-between mt-1.5" }, stages.map((s, i) => el("span", { class: `text-2xs ${i <= idx ? "text-ink" : "text-muted"}` }, s[1])));
  return el("div", { class: "mt-5" }, dots, labels);
}

function nextCard(a) {
  if (!a) {
    return el(
      "div",
      { class: "card p-6 text-center" },
      el("p", { class: "text-sm text-muted" }, "You have no upcoming appointments."),
      el("a", { href: "#/patient/book", class: "btn btn-primary btn-sm mt-3" }, icon("calendar-plus", { size: 16 }), "Book appointment")
    );
  }
  const when = new Date(a.scheduledAt);
  return el(
    "div",
    { class: "card p-6" },
    el(
      "div",
      { class: "flex items-start justify-between gap-4" },
      el(
        "div",
        { class: "flex items-center gap-4 min-w-0" },
        el(
          "div",
          { class: "shrink-0 w-16 rounded-lg bg-canvas border border-hairline text-center py-2" },
          el("div", { class: "text-2xs text-muted uppercase" }, fmtWeekday(when)),
          el("div", { class: "text-2xl font-display font-bold tabular-nums leading-none mt-0.5" }, String(when.getDate())),
          el("div", { class: "text-2xs text-muted tabular-nums" }, fmtTime(when))
        ),
        el(
          "div",
          { class: "min-w-0" },
          el("div", { class: "text-2xs font-medium uppercase tracking-wider text-muted" }, "Next appointment"),
          el("div", { class: "text-lg font-semibold truncate mt-0.5" }, a.doctor ? a.doctor.fullName : "—"),
          el("div", { class: "text-sm text-muted truncate" }, `${a.department ? a.department.name : ""}${a.doctor ? " · Room " + a.doctor.roomNumber : ""} · Token ${a.tokenNumber}`)
        )
      ),
      statusBadge(a.status)
    ),
    miniStepper(a.status),
    el("div", { class: "flex justify-end mt-5" }, el("a", { href: `#/patient/appointments/${a.id}`, class: "btn btn-secondary btn-sm" }, "View details"))
  );
}

function chips(items) {
  if (!items || !items.length) return el("span", { class: "text-sm text-muted" }, "None recorded");
  return el("div", { class: "flex flex-wrap gap-1.5" }, items.map((t) => el("span", { class: "inline-flex items-center h-6 px-2 rounded-md bg-canvas border border-hairline text-xs text-ink" }, t)));
}

function recentRow(a) {
  return el(
    "a",
    { href: `#/patient/appointments/${a.id}`, class: "flex items-center gap-3 px-4 py-3 border-t border-hairline first:border-0 hover:bg-canvas/60 transition-colors" },
    el("div", { class: "min-w-0 flex-1" }, el("div", { class: "text-sm font-medium text-ink truncate" }, a.doctor ? a.doctor.fullName : "—"), el("div", { class: "text-2xs text-muted tabular-nums" }, `${fmtDate(a.scheduledAt)} · ${a.department ? a.department.name : ""}`)),
    statusBadge(a.status)
  );
}

export function patientOverviewView(patientId) {
  const p = patientsSvc.get(patientId);
  const all = appointments.forPatient(patientId);
  const upcoming = all.filter((a) => ACTIVE.has(a.status)).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
  const past = all.filter((a) => !ACTIVE.has(a.status));
  const next = upcoming[0] || null;
  const lastVisit = past[0] || null;

  const snapshot = el(
    "div",
    { class: "card p-5" },
    el("h3", { class: "text-sm font-semibold mb-4" }, "Health snapshot"),
    el(
      "dl",
      { class: "space-y-4" },
      el("div", { class: "flex items-center justify-between" }, el("dt", { class: "text-2xs uppercase tracking-wider text-muted" }, "Blood group"), el("dd", { class: "text-sm font-medium tabular-nums" }, p.bloodGroup || "—")),
      el("div", null, el("dt", { class: "text-2xs uppercase tracking-wider text-muted mb-1.5" }, "Allergies"), el("dd", null, chips(p.allergies))),
      el("div", null, el("dt", { class: "text-2xs uppercase tracking-wider text-muted mb-1.5" }, "Chronic conditions"), el("dd", null, chips(p.chronicConditions)))
    )
  );

  const recent = el(
    "div",
    { class: "card overflow-hidden" },
    el("div", { class: "px-4 h-11 flex items-center justify-between border-b border-hairline" }, el("h3", { class: "text-sm font-semibold" }, "Recent visits"), el("a", { href: "#/patient/appointments", class: "text-2xs text-muted hover:text-ink" }, "View all")),
    past.length ? el("div", null, past.slice(0, 4).map(recentRow)) : el("div", { class: "px-4 py-10 text-center text-sm text-muted" }, "No past visits yet.")
  );

  return el(
    "section",
    { class: "max-w-4xl mx-auto animate-fade-in space-y-5" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4" },
      el("div", null, el("h2", { class: "text-2xl font-semibold tracking-tight" }, `Welcome back, ${firstName(p.fullName)}`), el("p", { class: "text-sm text-muted mt-1 tabular-nums" }, `${p.mrn} · ${age(p.dateOfBirth)}y`)),
      el("a", { href: "#/patient/book", class: "btn btn-primary btn-sm" }, icon("calendar-plus", { size: 16 }), "Book appointment")
    ),
    nextCard(next),
    el(
      "div",
      { class: "grid grid-cols-3 gap-4" },
      stat(upcoming.length, "Upcoming"),
      stat(past.length, "Past visits"),
      stat(lastVisit ? fmtDate(lastVisit.scheduledAt).replace(/ \d{4}$/, "") : "—", "Last visit")
    ),
    el("div", { class: "grid md:grid-cols-2 gap-5" }, recent, snapshot)
  );
}
