// state-machine.js — the appointment lifecycle. The UI must never jump states;
// every transition goes through here, which validates it, stamps the right
// timestamp, and appends an append-only row to appointmentEvents (the audit rail
// that powers the journey timeline).
import { store } from "./store.js";

export const STATUSES = [
  "scheduled",
  "checked_in",
  "in_consultation",
  "completed",
  "admitted",
  "discharged",
  "cancelled",
  "no_show",
];

// Human labels + display order for badges/timelines (one place, reused everywhere).
export const STATUS_META = {
  scheduled: { label: "Scheduled", order: 1 },
  checked_in: { label: "Checked in", order: 2 },
  in_consultation: { label: "In consultation", order: 3 },
  completed: { label: "Completed", order: 4 },
  admitted: { label: "Admitted", order: 4 },
  discharged: { label: "Discharged", order: 5 },
  cancelled: { label: "Cancelled", order: 9 },
  no_show: { label: "No show", order: 9 },
};

// Allowed forward transitions.
export const TRANSITIONS = {
  scheduled: ["checked_in", "cancelled", "no_show"],
  checked_in: ["in_consultation", "cancelled", "no_show"],
  in_consultation: ["completed", "admitted"],
  admitted: ["discharged"],
  completed: [],
  discharged: [],
  cancelled: [],
  no_show: [],
};

// status -> the appointment timestamp field it sets when reached.
const TIMESTAMP_FIELD = {
  checked_in: "checkedInAt",
  in_consultation: "startedAt",
  completed: "completedAt",
};

export function canTransition(from, to) {
  return (TRANSITIONS[from] || []).includes(to);
}
export function nextStates(from) {
  return TRANSITIONS[from] || [];
}
export function isTerminal(status) {
  return (TRANSITIONS[status] || []).length === 0;
}

/**
 * Move an appointment to a new status.
 * @returns { appointment, event } — throws if the transition is not allowed.
 */
export function transition(appointmentId, to, { actorRole, actorName, note = "", at = new Date() } = {}) {
  const appt = store.find("appointments", appointmentId);
  if (!appt) throw new Error(`Unknown appointment: ${appointmentId}`);
  if (!canTransition(appt.status, to)) {
    throw new Error(`Illegal transition: ${appt.status} → ${to}`);
  }

  const from = appt.status;
  const atISO = at instanceof Date ? at.toISOString() : at;

  const patch = { status: to };
  if (TIMESTAMP_FIELD[to]) patch[TIMESTAMP_FIELD[to]] = atISO;
  const appointment = store.update("appointments", appointmentId, patch);

  const event = store.insert("appointmentEvents", {
    appointmentId,
    from,
    to,
    actorRole: actorRole || "system",
    actorName: actorName || "System",
    note,
    at: atISO,
  });

  return { appointment, event };
}
