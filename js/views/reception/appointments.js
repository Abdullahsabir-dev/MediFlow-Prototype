// Reception → Appointments. Today's appointments across all doctors (overview).
import { el, fmtTime } from "../../ui.js";
import { statusBadge } from "../../components/status-badge.js";
import * as appointments from "../../services/appointments.js";

export function receptionAppointmentsView() {
  const rows = appointments.today();

  const table =
    rows.length === 0
      ? el("div", { class: "card p-12 text-center text-sm text-muted" }, "No appointments scheduled for today.")
      : el(
          "div",
          { class: "card overflow-hidden" },
          el(
            "table",
            { class: "table" },
            el("thead", null, el("tr", null, ["Time", "Token", "Patient", "Doctor", "Department", "Status"].map((h) => el("th", null, h)))),
            el(
              "tbody",
              null,
              rows.map((a) =>
                el(
                  "tr",
                  { class: "cursor-pointer", onClick: () => (location.hash = `#/reception/appointments/${a.id}`) },
                  el("td", { class: "tabular-nums whitespace-nowrap" }, fmtTime(a.scheduledAt)),
                  el("td", { class: "tabular-nums text-muted" }, String(a.tokenNumber)),
                  el("td", { class: "font-medium" }, a.patient ? a.patient.fullName : "—"),
                  el("td", { class: "text-muted" }, a.doctor ? a.doctor.fullName : "—"),
                  el("td", { class: "text-muted" }, a.department ? a.department.name : "—"),
                  el("td", null, statusBadge(a.status))
                )
              )
            )
          )
        );

  return el(
    "section",
    { class: "max-w-5xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-5" },
      el("div", null, el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Today's appointments"), el("p", { class: "text-sm text-muted mt-1" }, "Everything booked across the hospital today.")),
      el("span", { class: "text-sm text-muted tabular-nums" }, `${rows.length} total`)
    ),
    table
  );
}
