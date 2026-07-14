// Doctor → Consultation. Vitals, symptoms, diagnosis, dynamic prescription rows,
// notes, follow-up. Record the consultation, then Complete visit → completed, or
// Admit patient → pick a ward + free bed → admitted (Phase 6).
import { el, icon, fmtTime, toast } from "../../ui.js";
import { navigate } from "../../router.js";
import * as doctorsSvc from "../../services/doctors.js";
import * as appointments from "../../services/appointments.js";
import { openAdmitDialog } from "../../components/admit-dialog.js";

function labeled(label, control, cls) {
  return el("div", { class: cls || "" }, el("label", { class: "label" }, label), control);
}

function rxRow(onRemove) {
  const drug = el("input", { class: "input", placeholder: "Medicine" });
  const dose = el("input", { class: "input", placeholder: "Dose" });
  const freq = el("input", { class: "input", placeholder: "Frequency" });
  const dur = el("input", { class: "input", placeholder: "Duration" });
  const node = el(
    "div",
    { class: "grid grid-cols-[1.4fr_1fr_1.2fr_1fr_auto] gap-2 items-center" },
    drug,
    dose,
    freq,
    dur,
    el("button", { type: "button", class: "btn-icon shrink-0", title: "Remove", onClick: () => onRemove(api) }, icon("x", { size: 16 }))
  );
  const api = {
    el: node,
    get() {
      const d = drug.value.trim();
      return d ? { drug: d, dose: dose.value.trim(), frequency: freq.value.trim(), duration: dur.value.trim() } : null;
    },
  };
  return api;
}

export function consultationView(id) {
  const doctor = doctorsSvc.get(appointments.get(id) ? appointments.get(id).doctorId : null);
  let a = appointments.get(id);

  if (!a) return el("section", { class: "max-w-3xl mx-auto animate-fade-in" }, el("div", { class: "card p-10 text-center text-sm text-muted" }, "Appointment not found."));

  // Reached via "Call patient" (already in consultation) or directly — make sure
  // the patient is in consultation before we chart them.
  if (a.status === "checked_in") {
    appointments.callPatient(id, doctor);
    a = appointments.get(id);
  }
  if (a.status !== "in_consultation") {
    return el(
      "section",
      { class: "max-w-3xl mx-auto animate-fade-in space-y-4" },
      el("a", { href: "#/doctor/queue", class: "text-sm text-muted hover:text-ink" }, "← Queue"),
      el("div", { class: "card p-10 text-center" }, el("p", { class: "text-sm text-muted" }, `This visit is already ${a.status.replace("_", " ")}.`), el("a", { href: `#/doctor/appointments/${id}`, class: "btn btn-secondary btn-sm mt-3" }, "View appointment"))
    );
  }

  // vitals
  const bp = el("input", { class: "input", placeholder: "120/80" });
  const pulse = el("input", { class: "input", type: "number", placeholder: "bpm" });
  const temp = el("input", { class: "input", type: "number", step: "0.1", placeholder: "°C" });
  const spo2 = el("input", { class: "input", type: "number", placeholder: "%" });
  const weight = el("input", { class: "input", type: "number", placeholder: "kg" });

  const symptoms = el("textarea", { class: "textarea", rows: 2, placeholder: "Presenting complaint" });
  const diagnosis = el("input", { class: "input", placeholder: "Clinical diagnosis" });
  const diagErr = el("p", { class: "text-2xs text-status-cancelled-text mt-1 hidden" }, "Add a diagnosis to complete the visit.");
  const notes = el("textarea", { class: "textarea", rows: 2, placeholder: "Advice, observations" });
  const followUp = el("input", { class: "input", type: "date" });

  const rxRows = [];
  const rxWrap = el("div", { class: "space-y-2" });
  function removeRx(api) {
    const i = rxRows.indexOf(api);
    if (i > -1) rxRows.splice(i, 1);
    api.el.remove();
    if (!rxRows.length) addRx();
  }
  function addRx() {
    const r = rxRow(removeRx);
    rxRows.push(r);
    rxWrap.append(r.el);
  }
  addRx();

  const num = (inp) => (inp.value.trim() ? Number(inp.value) : null);

  function requireDiagnosis() {
    if (diagnosis.value.trim()) return true;
    diagnosis.classList.add("field-error");
    diagErr.classList.remove("hidden");
    diagnosis.focus();
    return false;
  }

  function buildConsultation() {
    return {
      vitals: { bp: bp.value.trim() || null, pulse: num(pulse), tempC: num(temp), spo2: num(spo2), weightKg: num(weight) },
      symptoms: symptoms.value.trim() || null,
      diagnosis: diagnosis.value.trim(),
      prescriptions: rxRows.map((r) => r.get()).filter(Boolean),
      notes: notes.value.trim() || null,
      followUpDate: followUp.value || null,
    };
  }

  function complete() {
    if (!requireDiagnosis()) return;
    appointments.complete(id, { doctor, consultation: buildConsultation() });
    toast(`Visit completed — ${a.patient ? a.patient.fullName : "patient"}`, { type: "success" });
    navigate("#/doctor/queue");
  }

  function admit() {
    if (!requireDiagnosis()) return;
    appointments.recordConsultation(id, { doctor, consultation: buildConsultation() });
    openAdmitDialog({ appointment: a, doctor, onAdmitted: () => navigate(`#/doctor/appointments/${id}`) });
  }

  diagnosis.addEventListener("input", () => {
    diagnosis.classList.remove("field-error");
    diagErr.classList.add("hidden");
  });

  const header = el(
    "div",
    { class: "card p-5 flex items-center justify-between gap-4" },
    el(
      "div",
      { class: "min-w-0" },
      el("h2", { class: "text-lg font-semibold truncate" }, a.patient ? a.patient.fullName : "—"),
      el("div", { class: "text-2xs text-muted tabular-nums mt-0.5" }, `${a.patient ? a.patient.mrn + " · " : ""}Token ${a.tokenNumber} · scheduled ${fmtTime(a.scheduledAt)}`)
    ),
    a.reason ? el("div", { class: "text-sm text-muted max-w-[40%] text-right truncate" }, a.reason) : null
  );

  const form = el(
    "div",
    { class: "card p-6 space-y-6" },
    el(
      "div",
      null,
      el("h3", { class: "text-2xs font-medium uppercase tracking-wider text-muted mb-3" }, "Vitals"),
      el("div", { class: "grid grid-cols-2 sm:grid-cols-5 gap-3" }, labeled("BP", bp), labeled("Pulse", pulse), labeled("Temp °C", temp), labeled("SpO₂ %", spo2), labeled("Weight kg", weight))
    ),
    el("div", { class: "grid sm:grid-cols-2 gap-4" }, labeled("Symptoms", symptoms, "sm:col-span-2"), labeled("Diagnosis", el("div", null, diagnosis, diagErr), "sm:col-span-2")),
    el(
      "div",
      null,
      el("div", { class: "flex items-center justify-between mb-2" }, el("h3", { class: "text-2xs font-medium uppercase tracking-wider text-muted" }, "Prescription"), el("button", { type: "button", class: "btn btn-ghost btn-sm", onClick: addRx }, icon("plus", { size: 14 }), "Add medicine")),
      rxWrap
    ),
    el("div", { class: "grid sm:grid-cols-2 gap-4" }, labeled("Notes", notes, "sm:col-span-2"), labeled("Follow-up date", followUp))
  );

  return el(
    "section",
    { class: "max-w-3xl mx-auto animate-fade-in space-y-4" },
    el("a", { href: "#/doctor/queue", class: "inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink" }, "←", "Queue"),
    header,
    form,
    el(
      "div",
      { class: "flex items-center justify-end gap-2" },
      el("button", { type: "button", class: "btn btn-ghost", onClick: () => navigate("#/doctor/queue") }, "Cancel"),
      el("button", { type: "button", class: "btn btn-secondary", onClick: admit }, icon("bed", { size: 18 }), "Admit patient"),
      el("button", { type: "button", class: "btn btn-primary", onClick: complete }, icon("check", { size: 18 }), "Complete visit")
    )
  );
}
