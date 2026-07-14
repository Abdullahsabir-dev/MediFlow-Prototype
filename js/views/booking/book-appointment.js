// Booking flow: Department → Doctor → Time → Confirmation token card.
import { el, icon, fmtDate, fmtTime, fmtWeekday, initials, toast } from "../../ui.js";
import { navigate } from "../../router.js";
import { statusBadge } from "../../components/status-badge.js";
import { slotPicker } from "../../components/slot-picker.js";
import * as departments from "../../services/departments.js";
import * as doctorsSvc from "../../services/doctors.js";
import * as booking from "../../services/booking.js";
import * as patientsSvc from "../../services/patients.js";

const fee = (n) => `Rs ${Number(n).toLocaleString("en-PK")}`;

function stepper(step) {
  const steps = ["Department", "Doctor", "Time"];
  return el(
    "div",
    { class: "flex items-center gap-2 text-2xs font-medium" },
    ...steps.flatMap((label, i) => {
      const n = i + 1;
      const state = n < step ? "done" : n === step ? "current" : "todo";
      const dot = el(
        "span",
        {
          class:
            "inline-flex items-center justify-center w-5 h-5 rounded-full tabular-nums " +
            (state === "current" ? "bg-primary text-primary-fg" : state === "done" ? "bg-primary/10 text-primary" : "bg-canvas text-muted border border-hairline"),
        },
        state === "done" ? icon("check", { size: 12 }) : String(n)
      );
      const chip = el("span", { class: "flex items-center gap-1.5 " + (state === "todo" ? "text-muted" : "text-ink") }, dot, label);
      return i < steps.length - 1 ? [chip, el("span", { class: "w-6 h-px bg-hairline" })] : [chip];
    })
  );
}

function deptCard(dep, onPick) {
  return el(
    "button",
    { type: "button", class: "card p-5 text-left transition-colors hover:border-primary/50 focus-visible:border-primary", onClick: onPick },
    el("div", { class: "w-10 h-10 rounded-lg bg-canvas border border-hairline flex items-center justify-center text-ink" }, icon(dep.icon, { size: 20 })),
    el("div", { class: "font-semibold mt-3" }, dep.name),
    el("p", { class: "text-sm text-muted mt-0.5" }, dep.description),
    el("p", { class: "text-2xs text-muted mt-3 tabular-nums" }, `${departments.doctorCount(dep.id)} doctors`)
  );
}

function doctorCard(doc, onPick) {
  const next = booking.nextAvailableSlot(doc);
  return el(
    "button",
    { type: "button", class: "card p-5 text-left flex gap-4 transition-colors hover:border-primary/50 focus-visible:border-primary", onClick: onPick },
    el("div", { class: "w-11 h-11 rounded-full bg-canvas border border-hairline flex items-center justify-center text-sm font-semibold text-muted shrink-0" }, initials(doc.fullName)),
    el(
      "div",
      { class: "min-w-0 flex-1" },
      el("div", { class: "font-semibold truncate" }, doc.fullName),
      el("div", { class: "text-sm text-muted" }, doc.specialisation),
      el(
        "div",
        { class: "flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-2xs text-muted" },
        el("span", { class: "tabular-nums" }, `Room ${doc.roomNumber}`),
        el("span", { class: "text-hairline" }, "•"),
        el("span", { class: "tabular-nums" }, fee(doc.consultationFee))
      ),
      el(
        "div",
        { class: "text-2xs mt-2 " + (next ? "text-status-completed-text" : "text-muted") },
        next ? `Next available ${fmtWeekday(next)} ${fmtTime(next)}` : "No upcoming slots"
      )
    )
  );
}

export function bookAppointmentView(patientId, { actorRole = "receptionist", doneHref = "#/reception/patients" } = {}) {
  const patient = patientsSvc.get(patientId);
  if (!patient) {
    return el("section", { class: "max-w-4xl mx-auto animate-fade-in" }, el("div", { class: "card p-10 text-center text-sm text-muted" }, "Select a patient to book for."));
  }
  const bookedBy = actorRole === "patient" ? "patient" : "receptionist";
  const actorName = actorRole === "patient" ? patient.fullName : "Front desk";

  const state = { dep: null, doctor: null, slotIso: null, appt: null };
  const content = el("div", { class: "mt-6" });
  const stepRow = el("div", null);
  let step = 1;

  const setStep = (s) => {
    step = s;
    stepRow.replaceChildren(step <= 3 ? stepper(step) : el("span"));
    content.replaceChildren(renderStep());
  };

  function backBtn(to) {
    return el("button", { type: "button", class: "btn btn-ghost btn-sm mb-4", onClick: () => setStep(to) }, "← Back");
  }

  function renderStep() {
    if (step === 1) {
      return el(
        "div",
        { class: "animate-fade-in" },
        el("h3", { class: "text-sm font-semibold mb-4" }, "Choose a department"),
        el(
          "div",
          { class: "grid grid-cols-2 sm:grid-cols-3 gap-4" },
          departments.list().map((dep) => deptCard(dep, () => { state.dep = dep; state.doctor = null; state.slotIso = null; setStep(2); }))
        )
      );
    }

    if (step === 2) {
      const docs = doctorsSvc.byDepartment(state.dep.id);
      return el(
        "div",
        { class: "animate-fade-in" },
        backBtn(1),
        el("h3", { class: "text-sm font-semibold mb-4" }, `${state.dep.name} — choose a doctor`),
        el("div", { class: "grid sm:grid-cols-2 gap-4" }, docs.map((doc) => doctorCard(doc, () => { state.doctor = doc; state.slotIso = null; setStep(3); })))
      );
    }

    if (step === 3) {
      const confirmBtn = el("button", { type: "button", class: "btn btn-primary", disabled: true, onClick: doBook }, "Confirm booking");
      const reason = el("textarea", { class: "textarea", rows: 2, placeholder: "Reason for visit (optional)" });
      const picker = slotPicker(state.doctor, {
        onSelect: (iso) => {
          state.slotIso = iso;
          confirmBtn.disabled = !iso;
        },
      });

      function doBook() {
        if (!state.slotIso) return;
        state.appt = booking.book({ patientId, doctorId: state.doctor.id, scheduledAt: state.slotIso, reason: reason.value.trim(), bookedBy, actorName });
        toast(`Booked — token ${state.appt.tokenNumber}`, { type: "success" });
        setStep(4);
      }

      return el(
        "div",
        { class: "animate-fade-in" },
        backBtn(2),
        el(
          "div",
          { class: "flex items-center gap-3 mb-5" },
          el("div", { class: "w-10 h-10 rounded-full bg-canvas border border-hairline flex items-center justify-center text-sm font-semibold text-muted" }, initials(state.doctor.fullName)),
          el("div", null, el("div", { class: "font-semibold" }, state.doctor.fullName), el("div", { class: "text-2xs text-muted" }, `${state.dep.name} · Room ${state.doctor.roomNumber}`))
        ),
        el("h3", { class: "text-sm font-semibold mb-3" }, "Pick a time"),
        picker,
        el("div", { class: "mt-5" }, el("label", { class: "label" }, "Reason for visit"), reason),
        el("div", { class: "flex justify-end mt-5" }, confirmBtn)
      );
    }

    // step 4 — confirmation
    const a = state.appt;
    return el(
      "div",
      { class: "max-w-md mx-auto text-center animate-fade-in-up" },
      el("div", { class: "w-12 h-12 rounded-full bg-status-completed-soft text-status-completed-text flex items-center justify-center mx-auto" }, icon("check", { size: 24, stroke: 2.2 })),
      el("h3", { class: "text-lg font-semibold mt-4" }, "Appointment booked"),
      el("p", { class: "text-sm text-muted" }, "Share the token number with the patient."),
      el(
        "div",
        { class: "card p-6 mt-6 text-left" },
        el(
          "div",
          { class: "flex items-center justify-between pb-4 border-b border-hairline" },
          el("div", null, el("div", { class: "text-2xs uppercase tracking-wider text-muted" }, "Token"), el("div", { class: "font-display text-4xl font-bold tabular-nums" }, String(a.tokenNumber))),
          statusBadge(a.status)
        ),
        el(
          "dl",
          { class: "grid grid-cols-2 gap-x-4 gap-y-3 mt-4 text-sm" },
          kv("Patient", patient.fullName),
          kv("MRN", el("span", { class: "tabular-nums" }, patient.mrn)),
          kv("Doctor", state.doctor.fullName),
          kv("Department", state.dep.name),
          kv("Room", el("span", { class: "tabular-nums" }, state.doctor.roomNumber)),
          kv("Fee", el("span", { class: "tabular-nums" }, fee(state.doctor.consultationFee))),
          kv("Date", fmtDate(a.scheduledAt)),
          kv("Time", el("span", { class: "tabular-nums" }, fmtTime(a.scheduledAt)))
        )
      ),
      el(
        "div",
        { class: "flex justify-center gap-2 mt-6" },
        el("button", { type: "button", class: "btn btn-secondary", onClick: () => { state.dep = null; state.doctor = null; state.slotIso = null; state.appt = null; setStep(1); } }, "Book another"),
        el("button", { type: "button", class: "btn btn-primary", onClick: () => navigate(doneHref) }, "Done")
      )
    );
  }

  function kv(k, v) {
    return el("div", { class: "min-w-0" }, el("dt", { class: "text-2xs uppercase tracking-wider text-muted" }, k), el("dd", { class: "text-ink mt-0.5 truncate" }, v));
  }

  setStep(1);

  return el(
    "section",
    { class: "max-w-4xl mx-auto" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-2" },
      el(
        "div",
        null,
        el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Book appointment"),
        el("p", { class: "text-sm text-muted mt-1" }, el("span", null, "For "), el("span", { class: "text-ink font-medium" }, patient.fullName), el("span", { class: "tabular-nums" }, ` · ${patient.mrn}`))
      ),
      stepRow
    ),
    content
  );
}
