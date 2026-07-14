// Patient → My appointments (upcoming / past), each card opens the detail + timeline.
import { el, icon, fmtWeekday, fmtTime } from "../../ui.js";
import { statusBadge } from "../../components/status-badge.js";
import * as patientsSvc from "../../services/patients.js";
import * as appointments from "../../services/appointments.js";

const ACTIVE = new Set(["scheduled", "checked_in", "in_consultation", "admitted"]);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function apptCard(a) {
  const when = new Date(a.scheduledAt);
  return el(
    "a",
    { href: `#/patient/appointments/${a.id}`, class: "card p-4 flex items-center gap-4 transition-colors hover:border-primary/50" },
    el(
      "div",
      { class: "shrink-0 w-14 rounded-lg bg-canvas border border-hairline text-center py-1.5" },
      el("div", { class: "text-2xs text-muted uppercase" }, fmtWeekday(when)),
      el("div", { class: "text-lg font-display font-bold tabular-nums leading-none" }, String(when.getDate())),
      el("div", { class: "text-2xs text-muted" }, MON[when.getMonth()])
    ),
    el(
      "div",
      { class: "min-w-0 flex-1" },
      el("div", { class: "font-medium text-ink truncate" }, a.doctor ? a.doctor.fullName : "—"),
      el("div", { class: "text-sm text-muted truncate" }, `${a.department ? a.department.name : ""}${a.doctor ? " · Room " + a.doctor.roomNumber : ""}`),
      el("div", { class: "text-2xs text-muted mt-0.5 tabular-nums" }, `${fmtTime(when)} · Token ${a.tokenNumber}`)
    ),
    el("div", { class: "shrink-0" }, statusBadge(a.status))
  );
}

function emptyState(tab) {
  return el(
    "div",
    { class: "card p-12 text-center" },
    el("p", { class: "text-sm text-muted" }, tab === "upcoming" ? "No upcoming appointments." : "No past visits yet."),
    tab === "upcoming" ? el("a", { href: "#/patient/book", class: "btn btn-primary btn-sm mt-3" }, icon("calendar-plus", { size: 16 }), "Book appointment") : null
  );
}

export function myAppointmentsView(patientId) {
  const all = appointments.forPatient(patientId);
  const upcoming = all.filter((a) => ACTIVE.has(a.status)).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
  const past = all.filter((a) => !ACTIVE.has(a.status)); // already newest-first

  let tab = "upcoming";
  const listWrap = el("div", { class: "mt-5 space-y-3" });

  const tabBtn = (id, label, n) =>
    el(
      "button",
      {
        type: "button",
        class: "relative h-9 px-1 text-sm font-medium transition-colors " + (tab === id ? "text-ink" : "text-muted hover:text-ink"),
        onClick: () => {
          tab = id;
          paint();
        },
      },
      `${label} `,
      el("span", { class: "text-2xs tabular-nums text-muted" }, `(${n})`),
      tab === id ? el("span", { class: "absolute left-0 -bottom-px h-0.5 w-full bg-primary rounded-full" }) : null
    );

  const tabsRow = el("div", { class: "flex gap-5 border-b border-hairline" });

  function paint() {
    tabsRow.replaceChildren(tabBtn("upcoming", "Upcoming", upcoming.length), tabBtn("past", "Past", past.length));
    const rows = tab === "upcoming" ? upcoming : past;
    listWrap.replaceChildren(rows.length ? el("div", { class: "space-y-3" }, rows.map(apptCard)) : emptyState(tab));
  }
  paint();

  return el(
    "section",
    { class: "max-w-2xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-5" },
      el("div", null, el("h2", { class: "text-2xl font-semibold tracking-tight" }, "My appointments"), el("p", { class: "text-sm text-muted mt-1" }, "Your upcoming visits and past history.")),
      el("a", { href: "#/patient/book", class: "btn btn-primary btn-sm" }, icon("calendar-plus", { size: 16 }), "Book")
    ),
    tabsRow,
    listWrap
  );
}
