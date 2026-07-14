// wards service — beds, occupancy and the admission lifecycle. Views never touch
// the store directly; they go through here. Admit (doctor) and discharge (ward)
// both move the appointment through the state machine and keep a bed in sync.
import { store } from "../store.js";
import { transition } from "../state-machine.js";

const MS_DAY = 86400000;

/** All wards, in seed order. */
export function all() {
  return store.get("wards");
}

export function ward(id) {
  return store.find("wards", id);
}

/** Beds in a ward, ordered by bed number. */
export function bedsFor(wardId) {
  return store.where("beds", (b) => b.wardId === wardId).sort((a, b) => a.bedNumber.localeCompare(b.bedNumber, undefined, { numeric: true }));
}

export function freeBeds(wardId) {
  return bedsFor(wardId).filter((b) => b.status === "free");
}

/** Occupancy snapshot for a ward (or the whole facility when wardId is omitted). */
export function occupancy(wardId) {
  const beds = wardId ? store.where("beds", (b) => b.wardId === wardId) : store.get("beds");
  const count = (s) => beds.filter((b) => b.status === s).length;
  const occupied = count("occupied");
  const total = beds.length;
  return { total, occupied, free: count("free"), cleaning: count("cleaning"), maintenance: count("maintenance"), pct: total ? Math.round((occupied / total) * 100) : 0 };
}

function enrichAdmission(adm) {
  const appt = store.find("appointments", adm.appointmentId);
  const daysIn = Math.max(0, Math.floor((Date.now() - new Date(adm.admittedAt).getTime()) / MS_DAY));
  return {
    ...adm,
    patient: store.find("patients", adm.patientId),
    ward: store.find("wards", adm.wardId),
    bed: store.find("beds", adm.bedId),
    doctor: store.find("doctors", adm.admittingDoctorId),
    appointment: appt,
    daysIn,
  };
}

/** The admission attached to one bed (current inpatient), enriched, or null. */
export function admissionForBed(bedId) {
  const adm = store.find("admissions", (a) => a.bedId === bedId && !a.dischargedAt);
  return adm ? enrichAdmission(adm) : null;
}

/** Every current inpatient (not yet discharged), most recently admitted first. */
export function currentAdmissions() {
  return store
    .where("admissions", (a) => !a.dischargedAt)
    .map(enrichAdmission)
    .sort((a, b) => new Date(b.admittedAt) - new Date(a.admittedAt));
}

// ---- lifecycle actions ----

/**
 * Admit a patient from their (in-consultation) appointment to a bed.
 * Flips the bed to occupied, writes the admission, and transitions the
 * appointment in_consultation → admitted (append-only event trail).
 */
export function admit({ appointmentId, bed, doctor, notes = "" }) {
  const w = store.find("wards", bed.wardId);
  store.update("beds", bed.id, { status: "occupied" });
  const appt = store.find("appointments", appointmentId);
  const admission = store.insert("admissions", {
    appointmentId,
    patientId: appt.patientId,
    wardId: bed.wardId,
    bedId: bed.id,
    admittingDoctorId: doctor.id,
    admittedAt: new Date().toISOString(),
    dischargedAt: null,
    admissionNotes: notes.trim() || null,
    dischargeSummary: null,
  });
  transition(appointmentId, "admitted", {
    actorRole: "doctor",
    actorName: doctor.fullName,
    note: `Admitted to ${w ? w.name : "ward"}, bed ${bed.bedNumber}`,
  });
  return admission;
}

/**
 * Discharge an inpatient. Frees the bed, closes the admission with a summary,
 * and transitions the appointment admitted → discharged.
 */
export function discharge({ admissionId, summary = "" }) {
  const adm = store.find("admissions", admissionId);
  if (!adm || adm.dischargedAt) return null;
  const bed = store.find("beds", adm.bedId);
  if (bed) store.update("beds", bed.id, { status: "free" });
  const closed = store.update("admissions", admissionId, {
    dischargedAt: new Date().toISOString(),
    dischargeSummary: summary.trim() || "Discharged in stable condition.",
  });
  transition(adm.appointmentId, "discharged", {
    actorRole: "ward_manager",
    actorName: "Ward desk",
    note: `Discharged, bed ${bed ? bed.bedNumber : ""} freed`,
  });
  return closed;
}
