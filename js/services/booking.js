// booking service — derives real bookable slots and creates appointments.
// Free slots = a doctor's weekly availability expanded into slotMinutes chunks,
// minus already-booked appointments (status not cancelled / no_show), minus the past.
import { store } from "../store.js";

const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

function bookedTimes(doctorId) {
  return new Set(
    store
      .where("appointments", (a) => a.doctorId === doctorId && a.status !== "cancelled" && a.status !== "no_show")
      .map((a) => new Date(a.scheduledAt).getTime())
  );
}

/** Every slot for a doctor on a date, each tagged { booked, past }. */
export function slotsFor(doctor, date) {
  const dow = date.getDay();
  const blocks = doctor.availability.filter((a) => a.dayOfWeek === dow);
  const now = new Date();
  const booked = bookedTimes(doctor.id);
  const slots = [];
  for (const b of blocks) {
    const [sh, sm] = b.start.split(":").map(Number);
    const [eh, em] = b.end.split(":").map(Number);
    let t = new Date(date.getFullYear(), date.getMonth(), date.getDate(), sh, sm);
    const end = new Date(date.getFullYear(), date.getMonth(), date.getDate(), eh, em);
    while (t < end) {
      slots.push({ time: new Date(t), iso: t.toISOString(), booked: booked.has(t.getTime()), past: t < now });
      t = new Date(t.getTime() + doctor.slotMinutes * 60000);
    }
  }
  return slots.sort((a, b) => a.time - b.time);
}

/** Upcoming dates (from today) that have at least one open slot. */
export function availableDays(doctor, count = 12) {
  const days = [];
  const base = dayStart(new Date());
  for (let i = 0; i < 90 && days.length < count; i++) {
    const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    if (!doctor.availability.some((a) => a.dayOfWeek === day.getDay())) continue;
    if (slotsFor(doctor, day).some((s) => !s.booked && !s.past)) days.push(day);
  }
  return days;
}

export function nextAvailableSlot(doctor) {
  const days = availableDays(doctor, 1);
  if (!days.length) return null;
  const s = slotsFor(doctor, days[0]).find((x) => !x.booked && !x.past);
  return s ? s.time : null;
}

/** Create the appointment + its initial 'scheduled' event. Returns the appointment. */
export function book({ patientId, doctorId, scheduledAt, reason, bookedBy = "receptionist", actorName = "Front desk" }) {
  const doctor = store.find("doctors", doctorId);
  const dept = store.find("departments", doctor.departmentId);
  const when = new Date(scheduledAt);
  const token = store.where("appointments", (a) => a.doctorId === doctorId && sameDay(new Date(a.scheduledAt), when)).length + 1;

  const appt = store.insert("appointments", {
    patientId,
    doctorId,
    departmentId: doctor.departmentId,
    scheduledAt: when.toISOString(),
    durationMinutes: doctor.slotMinutes,
    tokenNumber: token,
    status: "scheduled",
    reason: reason || null,
    bookedBy,
    checkedInAt: null,
    startedAt: null,
    completedAt: null,
    createdAt: new Date().toISOString(),
  });

  store.insert("appointmentEvents", {
    appointmentId: appt.id,
    from: null,
    to: "scheduled",
    actorRole: bookedBy,
    actorName,
    note: `Booked for ${dept.name}, token ${token}`,
    at: new Date().toISOString(),
  });

  return appt;
}
