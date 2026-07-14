// Patient detail — profile card + visit history.
import { el, icon, fmtDate, fmtTime, age, initials } from "../../ui.js";
import { statusBadge } from "../../components/status-badge.js";
import * as patients from "../../services/patients.js";
import * as appointments from "../../services/appointments.js";

function dl(label, value) {
  return el(
    "div",
    { class: "min-w-0" },
    el("dt", { class: "text-2xs font-medium uppercase tracking-wider text-muted" }, label),
    el("dd", { class: "text-sm text-ink mt-0.5 break-words" }, value || "—")
  );
}

function chips(items) {
  if (!items || !items.length) return el("span", { class: "text-sm text-muted" }, "None recorded");
  return el(
    "div",
    { class: "flex flex-wrap gap-1.5" },
    items.map((t) => el("span", { class: "inline-flex items-center h-6 px-2 rounded-md bg-canvas border border-hairline text-xs text-ink" }, t))
  );
}

function visitRow(v) {
  return el(
    "tr",
    { class: "cursor-pointer", onClick: () => (location.hash = `#/reception/appointments/${v.id}`) },
    el(
      "td",
      { class: "whitespace-nowrap" },
      el("div", { class: "text-ink" }, fmtDate(v.scheduledAt)),
      el("div", { class: "text-2xs text-muted tabular-nums" }, fmtTime(v.scheduledAt))
    ),
    el("td", null, v.department ? v.department.name : "—"),
    el("td", { class: "text-muted" }, v.doctor ? v.doctor.fullName : "—"),
    el("td", { class: "text-muted max-w-[16rem] truncate" }, v.reason || "—"),
    el("td", null, statusBadge(v.status))
  );
}

export function patientDetailView(id) {
  const p = patients.get(id);
  if (!p) {
    return el(
      "section",
      { class: "max-w-4xl mx-auto animate-fade-in" },
      el("a", { href: "#/reception/patients", class: "text-sm text-muted hover:text-ink" }, "← Patients"),
      el("div", { class: "card p-10 text-center mt-4" }, el("p", { class: "text-sm text-muted" }, "That patient record was not found."))
    );
  }

  const visits = appointments.forPatient(id);

  const profile = el(
    "div",
    { class: "card p-6" },
    el(
      "div",
      { class: "flex items-start gap-4" },
      el("div", { class: "w-14 h-14 rounded-full bg-canvas border border-hairline flex items-center justify-center text-lg font-semibold text-muted shrink-0" }, initials(p.fullName)),
      el(
        "div",
        { class: "min-w-0" },
        el("h2", { class: "text-xl font-semibold tracking-tight truncate" }, p.fullName),
        el(
          "div",
          { class: "flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-sm text-muted" },
          el("span", { class: "tabular-nums" }, p.mrn),
          el("span", { class: "text-hairline" }, "•"),
          el("span", null, `${age(p.dateOfBirth)}y`),
          el("span", { class: "text-hairline" }, "•"),
          el("span", { class: "capitalize" }, p.gender),
          p.bloodGroup && el("span", { class: "text-hairline" }, "•"),
          p.bloodGroup && el("span", { class: "font-medium text-ink tabular-nums" }, p.bloodGroup)
        )
      )
    ),
    el(
      "dl",
      { class: "grid sm:grid-cols-2 gap-x-6 gap-y-4 mt-6 pt-6 border-t border-hairline" },
      dl("Phone", el("span", { class: "tabular-nums" }, p.phone)),
      dl("Email", p.email),
      dl("Date of birth", fmtDate(p.dateOfBirth)),
      dl("City", p.city),
      dl("Address", p.address),
      dl("Registered", fmtDate(p.createdAt)),
      el("div", { class: "sm:col-span-2" }, el("dt", { class: "text-2xs font-medium uppercase tracking-wider text-muted mb-1.5" }, "Allergies"), chips(p.allergies)),
      el("div", { class: "sm:col-span-2" }, el("dt", { class: "text-2xs font-medium uppercase tracking-wider text-muted mb-1.5" }, "Chronic conditions"), chips(p.chronicConditions)),
      dl("Emergency contact", p.emergencyContactName ? `${p.emergencyContactName}` : "—"),
      dl("Emergency phone", el("span", { class: "tabular-nums" }, p.emergencyContactPhone))
    )
  );

  const history = el(
    "div",
    { class: "card overflow-hidden" },
    el(
      "div",
      { class: "flex items-center justify-between px-5 h-12 border-b border-hairline" },
      el("h3", { class: "text-sm font-semibold" }, "Visit history"),
      el("span", { class: "text-2xs text-muted tabular-nums" }, `${visits.length} visit${visits.length === 1 ? "" : "s"}`)
    ),
    visits.length
      ? el(
          "table",
          { class: "table" },
          el("thead", null, el("tr", null, ["When", "Department", "Doctor", "Reason", "Status"].map((h) => el("th", null, h)))),
          el("tbody", null, visits.map(visitRow))
        )
      : el("div", { class: "px-5 py-12 text-center text-sm text-muted" }, "No visits yet. Book an appointment to start the record.")
  );

  return el(
    "section",
    { class: "max-w-4xl mx-auto animate-fade-in space-y-5" },
    el(
      "div",
      { class: "flex items-center justify-between" },
      el("a", { href: "#/reception/patients", class: "inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink" }, "←", "Patients"),
      el("a", { href: `#/reception/patients/${p.id}/book`, class: "btn btn-primary btn-sm" }, icon("calendar-plus", { size: 16 }), "Book appointment")
    ),
    profile,
    history
  );
}
