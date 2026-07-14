// patients service — the only place that reads/writes patient data.
// Views call these; they never touch the store directly.
import { store } from "../store.js";

/** All patients, newest registration first. */
export function list() {
  return [...store.get("patients")].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function get(id) {
  return store.find("patients", id);
}

/** Live search by name / MRN / phone. */
export function search(q) {
  const s = (q || "").trim().toLowerCase();
  const all = list();
  if (!s) return all;
  return all.filter(
    (p) =>
      p.fullName.toLowerCase().includes(s) ||
      (p.mrn || "").toLowerCase().includes(s) ||
      (p.phone || "").toLowerCase().includes(s)
  );
}

/** Next MRN, continuing the existing series (e.g. MF-2026-00026). */
export function nextMrn() {
  let max = 0;
  let prefix = "MF-2026-";
  let pad = 5;
  for (const p of store.get("patients")) {
    const m = String(p.mrn || "").match(/^(.*-)(\d+)$/);
    if (m) {
      prefix = m[1];
      pad = Math.max(pad, m[2].length);
      max = Math.max(max, parseInt(m[2], 10));
    }
  }
  return `${prefix}${String(max + 1).padStart(pad, "0")}`;
}

/** Register a new patient. Returns the inserted record (with id + MRN). */
export function create(input) {
  return store.insert("patients", {
    mrn: nextMrn(),
    fullName: input.fullName,
    dateOfBirth: input.dateOfBirth,
    gender: input.gender,
    phone: input.phone,
    email: input.email || null,
    address: input.address || null,
    city: input.city || null,
    bloodGroup: input.bloodGroup || null,
    allergies: input.allergies || [],
    chronicConditions: input.chronicConditions || [],
    emergencyContactName: input.emergencyContactName || null,
    emergencyContactPhone: input.emergencyContactPhone || null,
    createdAt: new Date().toISOString(),
  });
}
