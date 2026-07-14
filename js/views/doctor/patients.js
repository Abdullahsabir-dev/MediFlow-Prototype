// Doctor → Patients. The doctor's roster for today; each row opens the timeline.
import { el, fmtTime } from "../../ui.js";
import { statusBadge } from "../../components/status-badge.js";
import * as doctorsSvc from "../../services/doctors.js";
import * as appointments from "../../services/appointments.js";

export function doctorPatientsView(doctorId) {
  const doctor = doctorsSvc.get(doctorId);
  const rows = appointments.rosterFor(doctorId);

  const table =
    rows.length === 0
      ? el("div", { class: "card p-12 text-center text-sm text-muted" }, "No patients on today's list.")
      : el(
          "div",
          { class: "card overflow-hidden" },
          el(
            "table",
            { class: "table" },
            el("thead", null, el("tr", null, ["Token", "Time", "Patient", "Reason", "Status"].map((h) => el("th", null, h)))),
            el(
              "tbody",
              null,
              rows.map((a) =>
                el(
                  "tr",
                  { class: "cursor-pointer", onClick: () => (location.hash = `#/doctor/appointments/${a.id}`) },
                  el("td", { class: "tabular-nums text-muted" }, String(a.tokenNumber)),
                  el("td", { class: "tabular-nums whitespace-nowrap" }, fmtTime(a.scheduledAt)),
                  el("td", { class: "font-medium" }, a.patient ? a.patient.fullName : "—"),
                  el("td", { class: "text-muted max-w-[18rem] truncate" }, a.reason || "—"),
                  el("td", null, statusBadge(a.status))
                )
              )
            )
          )
        );

  return el(
    "section",
    { class: "max-w-4xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-5" },
      el("div", null, el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Patients"), el("p", { class: "text-sm text-muted mt-1" }, doctor ? `${doctor.fullName}'s roster today` : "")),
      el("span", { class: "text-sm text-muted tabular-nums" }, `${rows.length} today`)
    ),
    table
  );
}
