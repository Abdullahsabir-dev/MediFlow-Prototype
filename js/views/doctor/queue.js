// Doctor → Queue. Today's patients, ordered by token. Call a waiting patient
// (→ in consultation) and open their consultation.
import { el, icon, fmtTime, toast } from "../../ui.js";
import { navigate } from "../../router.js";
import * as doctorsSvc from "../../services/doctors.js";
import * as appointments from "../../services/appointments.js";

function waitingCard(a, doctor) {
  return el(
    "div",
    { class: "card p-4 flex items-center gap-4" },
    el("div", { class: "w-11 shrink-0 text-center" }, el("div", { class: "text-2xs text-muted uppercase" }, "Token"), el("div", { class: "text-lg font-display font-bold tabular-nums leading-none" }, String(a.tokenNumber))),
    el(
      "div",
      { class: "min-w-0 flex-1" },
      el("div", { class: "font-medium text-ink truncate" }, a.patient ? a.patient.fullName : "—"),
      el("div", { class: "text-sm text-muted truncate" }, a.reason || "—"),
      el("div", { class: "text-2xs text-muted tabular-nums mt-0.5" }, `Arrived · scheduled ${fmtTime(a.scheduledAt)}`)
    ),
    el(
      "button",
      {
        class: "btn btn-primary btn-sm shrink-0",
        onClick: () => {
          appointments.callPatient(a.id, doctor);
          navigate(`#/doctor/consult/${a.id}`);
        },
      },
      "Call patient",
      icon("chevron-down", { size: 14 })
    )
  );
}

function activeCard(a) {
  return el(
    "div",
    { class: "card p-5 border-status-in-consultation/40 bg-status-in-consultation-soft/40 flex items-center gap-4" },
    el("div", { class: "w-11 shrink-0 text-center" }, el("div", { class: "text-2xs text-status-in-consultation-text uppercase" }, "Token"), el("div", { class: "text-lg font-display font-bold tabular-nums leading-none text-ink" }, String(a.tokenNumber))),
    el(
      "div",
      { class: "min-w-0 flex-1" },
      el("div", { class: "font-medium text-ink truncate" }, a.patient ? a.patient.fullName : "—"),
      el("div", { class: "text-sm text-muted truncate" }, a.reason || "—"),
      el("div", { class: "text-2xs text-status-in-consultation-text mt-0.5" }, "In consultation now")
    ),
    el("a", { href: `#/doctor/consult/${a.id}`, class: "btn btn-primary btn-sm shrink-0" }, "Open consultation")
  );
}

export function doctorQueueView(doctorId) {
  const doctor = doctorsSvc.get(doctorId);
  const q = appointments.queueFor(doctorId);
  const active = q.filter((a) => a.status === "in_consultation");
  const waiting = q.filter((a) => a.status === "checked_in");
  const seenToday = appointments.rosterFor(doctorId).filter((a) => a.status === "completed" || a.status === "admitted").length;

  const body =
    q.length === 0
      ? el("div", { class: "card p-12 text-center" }, el("p", { class: "text-sm text-muted" }, "The queue is empty."), el("p", { class: "text-2xs text-muted mt-1" }, "Patients appear here once reception checks them in."))
      : el(
          "div",
          { class: "space-y-5" },
          active.length ? el("div", null, el("div", { class: "text-2xs font-medium uppercase tracking-wider text-muted mb-2" }, "With you now"), el("div", { class: "space-y-2.5" }, active.map(activeCard))) : null,
          el(
            "div",
            null,
            el("div", { class: "text-2xs font-medium uppercase tracking-wider text-muted mb-2" }, `Waiting · ${waiting.length}`),
            waiting.length ? el("div", { class: "space-y-2.5" }, waiting.map((a) => waitingCard(a, doctor))) : el("p", { class: "text-sm text-muted px-1" }, "No one waiting.")
          )
        );

  return el(
    "section",
    { class: "max-w-3xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-5" },
      el("div", null, el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Today's queue"), el("p", { class: "text-sm text-muted mt-1" }, doctor ? `${doctor.fullName} · Room ${doctor.roomNumber}` : "")),
      el("div", { class: "text-right" }, el("div", { class: "text-2xl font-display font-bold tabular-nums" }, String(seenToday)), el("div", { class: "text-2xs text-muted" }, "seen today"))
    ),
    body
  );
}
