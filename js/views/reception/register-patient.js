// Register a walk-in patient. Inline validation; MRN is auto-generated on save.
import { el, toast } from "../../ui.js";
import { field, required, notFutureDate, phone } from "../../components/form.js";
import { navigate } from "../../router.js";
import * as patients from "../../services/patients.js";

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];
const BLOOD = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => ({ value: b, label: b }));

function section(title, ...fields) {
  return el(
    "div",
    { class: "px-6 py-5 border-b border-hairline last:border-0" },
    el("h3", { class: "text-2xs font-medium uppercase tracking-wider text-muted mb-4" }, title),
    el("div", { class: "grid sm:grid-cols-2 gap-x-5 gap-y-4" }, ...fields)
  );
}

export function registerPatientView() {
  const f = {
    fullName: field({ name: "fullName", label: "Full name", required: true, placeholder: "e.g. Ahmed Ali", validate: required(), span: 2 }),
    dob: field({ name: "dob", label: "Date of birth", type: "date", required: true, validate: notFutureDate }),
    gender: field({ name: "gender", label: "Gender", type: "select", required: true, options: GENDERS, validate: required() }),
    phone: field({ name: "phone", label: "Phone", type: "tel", required: true, placeholder: "+92 3•• •••••••", validate: phone }),
    email: field({ name: "email", label: "Email", type: "email", placeholder: "optional" }),
    address: field({ name: "address", label: "Address", placeholder: "House, area", span: 2 }),
    city: field({ name: "city", label: "City", placeholder: "e.g. Lahore" }),
    blood: field({ name: "blood", label: "Blood group", type: "select", options: BLOOD }),
    allergies: field({ name: "allergies", label: "Allergies", placeholder: "Comma separated, e.g. Penicillin, Latex", span: 2 }),
    chronic: field({ name: "chronic", label: "Chronic conditions", placeholder: "Comma separated, e.g. Hypertension", span: 2 }),
    ecName: field({ name: "ecName", label: "Contact name", placeholder: "Next of kin" }),
    ecPhone: field({ name: "ecPhone", label: "Contact phone", type: "tel", placeholder: "+92 3•• •••••••" }),
  };

  const required4 = [f.fullName, f.dob, f.gender, f.phone];
  const toList = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);

  function submit(e) {
    e.preventDefault();
    const ok = required4.map((x) => x.validate()).every(Boolean);
    if (!ok) {
      const firstBad = required4.find((x) => x.control.classList.contains("field-error"));
      if (firstBad) firstBad.focus();
      toast("Fill in the required fields", { type: "error" });
      return;
    }
    const patient = patients.create({
      fullName: f.fullName.value,
      dateOfBirth: f.dob.value,
      gender: f.gender.value,
      phone: f.phone.value,
      email: f.email.value,
      address: f.address.value,
      city: f.city.value,
      bloodGroup: f.blood.value,
      allergies: toList(f.allergies.value),
      chronicConditions: toList(f.chronic.value),
      emergencyContactName: f.ecName.value,
      emergencyContactPhone: f.ecPhone.value,
    });
    toast(`Registered — ${patient.mrn}`, { type: "success" });
    navigate(`#/reception/patients/${patient.id}`);
  }

  const form = el(
    "form",
    { class: "card overflow-hidden", novalidate: true, onSubmit: submit },
    section("Personal", f.fullName.el, f.dob.el, f.gender.el, f.blood.el),
    section("Contact", f.phone.el, f.email.el, f.address.el, f.city.el),
    section("Clinical", f.allergies.el, f.chronic.el),
    section("Emergency contact", f.ecName.el, f.ecPhone.el),
    el(
      "div",
      { class: "flex items-center justify-end gap-2 px-6 py-4 bg-canvas/50" },
      el("button", { type: "reset", class: "btn btn-ghost" }, "Clear"),
      el("button", { type: "submit", class: "btn btn-primary" }, "Register patient")
    )
  );

  return el(
    "section",
    { class: "max-w-3xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "mb-6" },
      el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Register patient"),
      el("p", { class: "text-sm text-muted mt-1" }, "New walk-in. A medical record number is issued on save.")
    ),
    form
  );
}
