// routes.js — the route table. Every sidebar nav entry maps to a view; screens
// not yet built fall back to a scaffold. Detail routes (not in the sidebar) are
// appended and point their `nav` at the parent list so the sidebar stays lit.
import { NAV } from "./nav.js";
import { placeholderView } from "./views/placeholder.js";
import { registerPatientView } from "./views/reception/register-patient.js";
import { patientListView } from "./views/reception/patient-list.js";
import { patientDetailView } from "./views/reception/patient-detail.js";
import { bookAppointmentView } from "./views/booking/book-appointment.js";
import { myAppointmentsView } from "./views/patient/my-appointments.js";
import { patientOverviewView } from "./views/patient/overview.js";
import { appointmentDetailView } from "./views/appointment-detail.js";
import { checkInView } from "./views/reception/check-in.js";
import { receptionAppointmentsView } from "./views/reception/appointments.js";
import { doctorQueueView } from "./views/doctor/queue.js";
import { doctorPatientsView } from "./views/doctor/patients.js";
import { consultationView } from "./views/doctor/consultation.js";
import { bedBoardView } from "./views/ward/beds.js";
import { admissionsView } from "./views/ward/admissions.js";
import * as patients from "./services/patients.js";
import * as appts from "./services/appointments.js";
import { store } from "./store.js";

const demoPatientId = () => (store.snapshot().meta && store.snapshot().meta.demoPatientId) || "pat_0001";
const demoDoctorId = () => (store.snapshot().meta && store.snapshot().meta.demoDoctorId) || "doc_01";

// Built screens, keyed by their nav path.
const BUILT = {
  "#/patient": { title: "Overview", view: () => patientOverviewView(demoPatientId()) },
  "#/reception/register": { title: "Register patient", view: registerPatientView },
  "#/reception/patients": { title: "Patients", view: patientListView },
  "#/patient/book": { title: "Book appointment", view: () => bookAppointmentView(demoPatientId(), { actorRole: "patient", doneHref: "#/patient/appointments" }) },
  "#/patient/appointments": { title: "My appointments", view: () => myAppointmentsView(demoPatientId()) },
  "#/reception/appointments": { title: "Appointments", view: receptionAppointmentsView },
  "#/reception/checkin": { title: "Check-in", view: checkInView },
  "#/doctor/queue": { title: "Queue", view: () => doctorQueueView(demoDoctorId()) },
  "#/doctor/patients": { title: "Patients", view: () => doctorPatientsView(demoDoctorId()) },
  "#/ward/beds": { title: "Bed board", view: bedBoardView },
  "#/ward/admissions": { title: "Admissions", view: admissionsView },
};

export function buildRoutes() {
  const table = [];

  for (const [role, items] of Object.entries(NAV)) {
    for (const item of items) {
      const built = BUILT[item.path];
      table.push({
        path: item.path,
        role,
        nav: item.path,
        title: built ? built.title : item.label,
        view: built ? built.view : () => placeholderView(item.label),
      });
    }
  }

  // Detail routes
  table.push({
    path: "#/reception/patients/:id",
    role: "reception",
    nav: "#/reception/patients",
    title: (p) => (patients.get(p.id) ? patients.get(p.id).fullName : "Patient record"),
    view: (p) => patientDetailView(p.id),
  });
  table.push({
    path: "#/reception/patients/:id/book",
    role: "reception",
    nav: "#/reception/patients",
    title: "Book appointment",
    view: (p) => bookAppointmentView(p.id, { actorRole: "receptionist", doneHref: `#/reception/patients/${p.id}` }),
  });
  table.push({
    path: "#/patient/appointments/:id",
    role: "patient",
    nav: "#/patient/appointments",
    title: "Appointment",
    view: (p) => appointmentDetailView(p.id, { backHref: "#/patient/appointments", backLabel: "My appointments" }),
  });
  table.push({
    path: "#/reception/appointments/:id",
    role: "reception",
    nav: "#/reception/appointments",
    title: "Appointment",
    view: (p) => {
      const a = appts.get(p.id);
      return appointmentDetailView(p.id, { backHref: a ? `#/reception/patients/${a.patientId}` : "#/reception/patients", backLabel: "Back to patient" });
    },
  });
  table.push({
    path: "#/doctor/consult/:id",
    role: "doctor",
    nav: "#/doctor/queue",
    title: "Consultation",
    view: (p) => consultationView(p.id),
  });
  table.push({
    path: "#/doctor/appointments/:id",
    role: "doctor",
    nav: "#/doctor/patients",
    title: "Appointment",
    view: (p) => appointmentDetailView(p.id, { backHref: "#/doctor/patients", backLabel: "Patients" }),
  });

  return table;
}
