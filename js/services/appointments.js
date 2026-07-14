// appointments service — reads appointments and joins in the related records
// (doctor, department, patient) so views get everything they need in one shape.
// Also the write actions that move an appointment through its lifecycle.
import { store } from "../store.js";
import { transition } from "../state-machine.js";

const isToday = (iso) => {
  const d = new Date(iso);
  const n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
};
const byTime = (a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt);

export function enrich(a) {
  if (!a) return a;
  return {
    ...a,
    doctor: store.find("doctors", a.doctorId),
    department: store.find("departments", a.departmentId),
    patient: store.find("patients", a.patientId),
  };
}

export function get(id) {
  return enrich(store.find("appointments", id));
}

/** A patient's visits, most recent first, enriched. */
export function forPatient(patientId) {
  return store
    .where("appointments", (a) => a.patientId === patientId)
    .map(enrich)
    .sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));
}

/** Events for one appointment, oldest → newest (the journey rail). */
export function events(appointmentId) {
  return store
    .where("appointmentEvents", (e) => e.appointmentId === appointmentId)
    .sort((a, b) => new Date(a.at) - new Date(b.at));
}

/** Today's appointments (enriched, by time). */
export function today() {
  return store.where("appointments", (a) => isToday(a.scheduledAt)).map(enrich).sort(byTime);
}

/** Today's not-yet-arrived appointments — the reception check-in list. */
export function scheduledToday() {
  return today().filter((a) => a.status === "scheduled");
}

/** A doctor's live queue for today (checked in + in consultation), by token. */
export function queueFor(doctorId) {
  return today()
    .filter((a) => a.doctorId === doctorId && (a.status === "checked_in" || a.status === "in_consultation"))
    .sort((a, b) => a.tokenNumber - b.tokenNumber);
}

/** A doctor's full roster for today (any status), by time. */
export function rosterFor(doctorId) {
  return today().filter((a) => a.doctorId === doctorId);
}

// ---- lifecycle actions (each records an appointmentEvents row) ----
export function checkIn(id) {
  return transition(id, "checked_in", { actorRole: "receptionist", actorName: "Front desk", note: "Arrived, marked checked in" });
}

export function callPatient(id, doctor) {
  return transition(id, "in_consultation", { actorRole: "doctor", actorName: doctor.fullName, note: `Called to room ${doctor.roomNumber}` });
}

export function complete(id, { doctor, consultation }) {
  recordConsultation(id, { doctor, consultation });
  return transition(id, "completed", { actorRole: "doctor", actorName: doctor.fullName, note: "Consultation completed" });
}

/** Write the consultation record without moving status (used before an admit). */
export function recordConsultation(id, { doctor, consultation }) {
  if (consultation && !store.find("consultations", (c) => c.appointmentId === id)) {
    store.insert("consultations", { appointmentId: id, doctorId: doctor.id, ...consultation, createdAt: new Date().toISOString() });
  }
}

/** Consultation for an appointment, or null. */
export function consultation(appointmentId) {
  return store.find("consultations", (c) => c.appointmentId === appointmentId) || null;
}

/** Admission for an appointment (with ward + bed joined), or null. */
export function admission(appointmentId) {
  const adm = store.find("admissions", (a) => a.appointmentId === appointmentId);
  if (!adm) return null;
  return { ...adm, ward: store.find("wards", adm.wardId), bed: store.find("beds", adm.bedId) };
}
