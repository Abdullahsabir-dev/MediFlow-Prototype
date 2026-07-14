// appointment-detail.js — the appointment card + the live journey timeline
// (rendered straight from appointmentEvents), plus consultation / admission when
// they exist. Shared across personas; back link is passed in.
import { el, fmtDate, fmtTime, fmtWeekday } from "../ui.js";
import { statusBadge } from "../components/status-badge.js";
import { journeyTimeline } from "../components/journey-timeline.js";
import * as appointments from "../services/appointments.js";

const fee = (n) => `Rs ${Number(n).toLocaleString("en-PK")}`;

function kv(k, v) {
  return el("div", { class: "min-w-0" }, el("dt", { class: "text-2xs uppercase tracking-wider text-muted" }, k), el("dd", { class: "text-sm text-ink mt-0.5 break-words" }, v || "—"));
}

function card(title, ...body) {
  return el("div", { class: "card overflow-hidden" }, el("div", { class: "px-5 h-12 flex items-center border-b border-hairline" }, el("h3", { class: "text-sm font-semibold" }, title)), el("div", { class: "p-5" }, ...body));
}

function consultationCard(c) {
  const v = c.vitals || {};
  const vital = (label, val) => el("div", null, el("div", { class: "text-2xs text-muted" }, label), el("div", { class: "text-sm font-medium tabular-nums" }, val ?? "—"));
  return card(
    "Consultation",
    el("div", { class: "grid grid-cols-2 sm:grid-cols-5 gap-3 pb-4 border-b border-hairline" }, vital("BP", v.bp), vital("Pulse", v.pulse), vital("Temp °C", v.tempC), vital("SpO₂", v.spo2 ? `${v.spo2}%` : null), vital("Weight", v.weightKg ? `${v.weightKg}kg` : null)),
    el("dl", { class: "grid sm:grid-cols-2 gap-4 mt-4" }, kv("Symptoms", c.symptoms), kv("Diagnosis", c.diagnosis), c.followUpDate ? kv("Follow-up", fmtDate(c.followUpDate)) : null, c.notes ? kv("Notes", c.notes) : null),
    c.prescriptions && c.prescriptions.length
      ? el(
          "div",
          { class: "mt-4" },
          el("div", { class: "text-2xs uppercase tracking-wider text-muted mb-2" }, "Prescription"),
          el(
            "table",
            { class: "table" },
            el("thead", null, el("tr", null, ["Drug", "Dose", "Frequency", "Duration"].map((h) => el("th", null, h)))),
            el("tbody", null, c.prescriptions.map((rx) => el("tr", null, el("td", { class: "font-medium" }, rx.drug), el("td", { class: "text-muted" }, rx.dose), el("td", { class: "text-muted" }, rx.frequency), el("td", { class: "text-muted" }, rx.duration))))
          )
        )
      : null
  );
}

function admissionCard(adm) {
  return card(
    "Admission",
    el(
      "dl",
      { class: "grid sm:grid-cols-2 gap-4" },
      kv("Ward", adm.ward ? adm.ward.name : "—"),
      kv("Bed", adm.bed ? el("span", { class: "tabular-nums" }, adm.bed.bedNumber) : "—"),
      kv("Admitted", fmtDate(adm.admittedAt)),
      kv("Discharged", adm.dischargedAt ? fmtDate(adm.dischargedAt) : el("span", { class: "text-status-admitted-text font-medium" }, "Currently admitted")),
      adm.dischargeSummary ? el("div", { class: "sm:col-span-2" }, kv("Discharge summary", adm.dischargeSummary)) : null
    )
  );
}

export function appointmentDetailView(id, { backHref = "#/patient/appointments", backLabel = "Back" } = {}) {
  const a = appointments.get(id);
  if (!a) {
    return el("section", { class: "max-w-3xl mx-auto animate-fade-in" }, el("a", { href: backHref, class: "text-sm text-muted hover:text-ink" }, "← " + backLabel), el("div", { class: "card p-10 text-center mt-4 text-sm text-muted" }, "That appointment was not found."));
  }

  const events = appointments.events(id);
  const consult = appointments.consultation(id);
  const adm = appointments.admission(id);
  const when = new Date(a.scheduledAt);

  const summary = el(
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
          el("h2", { class: "text-xl font-semibold tracking-tight truncate" }, a.doctor ? a.doctor.fullName : "—"),
          el("p", { class: "text-sm text-muted" }, `${a.department ? a.department.name : ""}${a.doctor ? " · Room " + a.doctor.roomNumber : ""}`),
          a.patient ? el("p", { class: "text-2xs text-muted mt-1 tabular-nums" }, `${a.patient.fullName} · ${a.patient.mrn}`) : null
        )
      ),
      el("div", { class: "text-right shrink-0" }, statusBadge(a.status), el("div", { class: "text-2xs text-muted mt-2 tabular-nums" }, `Token ${a.tokenNumber}`))
    ),
    a.reason ? el("div", { class: "mt-5 pt-5 border-t border-hairline" }, kv("Reason for visit", a.reason)) : null
  );

  return el(
    "section",
    { class: "max-w-3xl mx-auto animate-fade-in space-y-5" },
    el("a", { href: backHref, class: "inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink" }, "←", backLabel),
    summary,
    card("Journey", journeyTimeline(events)),
    consult ? consultationCard(consult) : null,
    adm ? admissionCard(adm) : null
  );
}
