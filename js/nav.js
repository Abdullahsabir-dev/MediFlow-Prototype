// nav.js — the five personas and their role-scoped navigation.
// Single source of truth for the sidebar, the role switcher, and the router.
// Route paths are hash routes; the first segment after #/ is the role id.

export const ROLES = [
  { id: "patient", label: "Patient", icon: "user" },
  { id: "reception", label: "Reception", icon: "clipboard" },
  { id: "doctor", label: "Doctor", icon: "activity" },
  { id: "ward", label: "Ward", icon: "bed" },
  { id: "admin", label: "Admin", icon: "grid" },
];

export const NAV = {
  patient: [
    { path: "#/patient", label: "Overview", icon: "bars" },
    { path: "#/patient/book", label: "Book appointment", icon: "calendar-plus" },
    { path: "#/patient/appointments", label: "My appointments", icon: "calendar" },
  ],
  reception: [
    { path: "#/reception/register", label: "Register patient", icon: "user-plus" },
    { path: "#/reception/patients", label: "Patients", icon: "users" },
    { path: "#/reception/appointments", label: "Appointments", icon: "calendar" },
    { path: "#/reception/checkin", label: "Check-in", icon: "clipboard-check" },
  ],
  doctor: [
    { path: "#/doctor/queue", label: "Queue", icon: "list" },
    { path: "#/doctor/patients", label: "Patients", icon: "users" },
  ],
  ward: [
    { path: "#/ward/beds", label: "Bed board", icon: "grid" },
    { path: "#/ward/admissions", label: "Admissions", icon: "bed" },
  ],
  admin: [
    { path: "#/admin", label: "Dashboard", icon: "bars" },
    { path: "#/admin/doctors", label: "Doctors", icon: "user" },
    { path: "#/admin/departments", label: "Departments", icon: "building" },
    { path: "#/admin/schedules", label: "Schedules", icon: "clock" },
  ],
};

export function roleMeta(id) {
  return ROLES.find((r) => r.id === id) || ROLES[0];
}

export function defaultRoute(role) {
  return (NAV[role] && NAV[role][0].path) || "#/patient";
}

// Role id parsed from a hash path, e.g. "#/reception/checkin" -> "reception".
export function roleFromPath(hash) {
  const seg = (hash || "").replace(/^#\/?/, "").split("/")[0];
  return NAV[seg] ? seg : null;
}

// Flat lookup of every known route -> its nav entry (+ role).
export function findRoute(hash) {
  for (const [role, items] of Object.entries(NAV)) {
    const hit = items.find((it) => it.path === hash);
    if (hit) return { ...hit, role };
  }
  return null;
}
