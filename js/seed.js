// seed.js — the demo dataset, in the DATA_MODEL.js shape. Pure (no DOM / storage).
// Generated RELATIVE TO TODAY with a fixed PRNG, so the data is the same on every
// reset but "today" is always rich, whenever the demo is opened.
//
// Demo identities (fixed, per the role switcher): patient = pat_0001, doctor = doc_01.

export const SEED_VERSION = 1;

/* ---------------- deterministic randomness ---------------- */
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rnd = mulberry32(20260714);
const randInt = (min, max) => min + Math.floor(rnd() * (max - min + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const sample = (arr, n) => {
  const c = [...arr];
  const out = [];
  while (out.length < n && c.length) out.push(c.splice(Math.floor(rnd() * c.length), 1)[0]);
  return out;
};

/* ---------------- date helpers (local wall-clock → ISO) ---------------- */
const NOW = new Date();
const TODAY = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());
// A fixed "clinic clock" so today looks like a live mid-morning session regardless
// of the real time the demo is opened.
const CLINIC_HOUR = 11;
const CLINIC_MIN = 10;

const iso = (d) => d.toISOString();
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const at = (d, h, m) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
const addMin = (d, m) => new Date(d.getTime() + m * 60000);
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayKey = (isoStr) => {
  const d = new Date(isoStr);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};
const clinicNow = at(TODAY, CLINIC_HOUR, CLINIC_MIN);

/* ============================================================
   Static reference data
   ============================================================ */
const _departments = [
  { id: "dep_card", name: "Cardiology", code: "CARD", icon: "heart", description: "Heart and vascular care" },
  { id: "dep_orth", name: "Orthopaedics", code: "ORTH", icon: "bone", description: "Bones, joints and fractures" },
  { id: "dep_peds", name: "Pediatrics", code: "PEDS", icon: "baby", description: "Child health, birth to 16" },
  { id: "dep_derm", name: "Dermatology", code: "DERM", icon: "scan-face", description: "Skin, hair and nails" },
  { id: "dep_gyne", name: "Gynaecology", code: "GYNE", icon: "venus", description: "Women's health and antenatal care" },
  { id: "dep_genm", name: "General Medicine", code: "GENM", icon: "stethoscope", description: "Everyday illness and walk-ins" },
];

// availability: weekly recurring blocks; dayOfWeek 0 = Sunday.
const _doctors = [
  { id: "doc_01", departmentId: "dep_card", fullName: "Dr. Ayesha Siddiqui", specialisation: "Interventional Cardiologist", qualification: "MBBS, FCPS (Cardiology)", roomNumber: "C-204", consultationFee: 3500, experienceYears: 12, slotMinutes: 20, isActive: true,
    availability: [d(1, "09:00", "13:00"), d(2, "09:00", "13:00"), d(3, "09:00", "13:00"), d(4, "09:00", "13:00"), d(6, "10:00", "13:00")] },
  { id: "doc_02", departmentId: "dep_card", fullName: "Dr. Bilal Ahmed Khan", specialisation: "Consultant Cardiologist", qualification: "MBBS, MRCP (UK)", roomNumber: "C-206", consultationFee: 3000, experienceYears: 9, slotMinutes: 20, isActive: true,
    availability: [d(1, "14:00", "18:00"), d(3, "14:00", "18:00"), d(5, "14:00", "18:00")] },
  { id: "doc_03", departmentId: "dep_orth", fullName: "Dr. Faisal Mahmood", specialisation: "Orthopaedic Surgeon", qualification: "MBBS, FCPS (Orthopaedics)", roomNumber: "O-110", consultationFee: 3200, experienceYears: 15, slotMinutes: 15, isActive: true,
    availability: [d(1, "10:00", "14:00"), d(2, "10:00", "14:00"), d(4, "10:00", "14:00"), d(5, "10:00", "14:00")] },
  { id: "doc_04", departmentId: "dep_orth", fullName: "Dr. Sara Chen", specialisation: "Sports Medicine", qualification: "MBBS, MSc (Sports Med)", roomNumber: "O-112", consultationFee: 3000, experienceYears: 8, slotMinutes: 15, isActive: true,
    availability: [d(2, "15:00", "19:00"), d(3, "15:00", "19:00"), d(6, "15:00", "18:00")] },
  { id: "doc_05", departmentId: "dep_peds", fullName: "Dr. Nadia Hussain", specialisation: "Consultant Pediatrician", qualification: "MBBS, FCPS (Paediatrics)", roomNumber: "P-A2", consultationFee: 2500, experienceYears: 11, slotMinutes: 15, isActive: true,
    availability: [d(1, "09:00", "12:00"), d(2, "09:00", "12:00"), d(3, "09:00", "12:00"), d(4, "09:00", "12:00"), d(5, "09:00", "12:00")] },
  { id: "doc_06", departmentId: "dep_peds", fullName: "Dr. Michael O'Brien", specialisation: "Neonatologist", qualification: "MBBS, MD (Paediatrics)", roomNumber: "P-A4", consultationFee: 2800, experienceYears: 14, slotMinutes: 20, isActive: true,
    availability: [d(1, "14:00", "17:00"), d(3, "14:00", "17:00"), d(5, "14:00", "17:00")] },
  { id: "doc_07", departmentId: "dep_derm", fullName: "Dr. Zara Malik", specialisation: "Dermatologist", qualification: "MBBS, FCPS (Dermatology)", roomNumber: "D-305", consultationFee: 2800, experienceYears: 7, slotMinutes: 15, isActive: true,
    availability: [d(1, "11:00", "15:00"), d(2, "11:00", "15:00"), d(4, "11:00", "15:00"), d(6, "11:00", "14:00")] },
  { id: "doc_08", departmentId: "dep_derm", fullName: "Dr. Omar Farooq", specialisation: "Cosmetic Dermatology", qualification: "MBBS, Dip. Dermatology", roomNumber: "D-307", consultationFee: 4000, experienceYears: 10, slotMinutes: 20, isActive: true,
    availability: [d(3, "15:00", "19:00"), d(4, "15:00", "19:00"), d(5, "15:00", "19:00")] },
  { id: "doc_09", departmentId: "dep_gyne", fullName: "Dr. Hina Raza", specialisation: "Obstetrician & Gynaecologist", qualification: "MBBS, FCPS (Gynae)", roomNumber: "G-201", consultationFee: 3000, experienceYears: 13, slotMinutes: 20, isActive: true,
    availability: [d(1, "09:00", "13:00"), d(2, "09:00", "13:00"), d(3, "09:00", "13:00"), d(5, "09:00", "13:00")] },
  { id: "doc_10", departmentId: "dep_gyne", fullName: "Dr. Priya Sharma", specialisation: "Gynaecologist", qualification: "MBBS, MS (Gynae)", roomNumber: "G-203", consultationFee: 2900, experienceYears: 9, slotMinutes: 20, isActive: true,
    availability: [d(2, "14:00", "18:00"), d(4, "14:00", "18:00"), d(6, "14:00", "17:00")] },
  { id: "doc_11", departmentId: "dep_genm", fullName: "Dr. Imran Qureshi", specialisation: "Consultant Physician", qualification: "MBBS, FCPS (Medicine)", roomNumber: "M-101", consultationFee: 2000, experienceYears: 16, slotMinutes: 12, isActive: true,
    availability: [d(1, "09:00", "13:00"), d(2, "09:00", "13:00"), d(3, "09:00", "13:00"), d(4, "09:00", "13:00"), d(5, "09:00", "13:00"), d(6, "09:00", "12:00")] },
  { id: "doc_12", departmentId: "dep_genm", fullName: "Dr. Elena Volkov", specialisation: "Internal Medicine", qualification: "MBBS, MRCP (UK)", roomNumber: "M-103", consultationFee: 2200, experienceYears: 6, slotMinutes: 15, isActive: true,
    availability: [d(1, "10:00", "14:00"), d(3, "10:00", "14:00"), d(5, "10:00", "14:00")] },
].map((doc) => ({ ...doc, avatarUrl: null }));

function d(dayOfWeek, start, end) {
  return { dayOfWeek, start, end };
}

// Guarantee a few doctors (across departments) are bookable *today*, whatever weekday it is.
(function ensureTodayAvailability() {
  const dow = TODAY.getDay();
  for (const id of ["doc_01", "doc_05", "doc_11", "doc_07"]) {
    const doc = _doctors.find((x) => x.id === id);
    if (!doc.availability.some((a) => a.dayOfWeek === dow)) {
      doc.availability.push(d(dow, "09:00", "13:00"));
      doc.availability.sort((a, b) => a.dayOfWeek - b.dayOfWeek);
    }
  }
})();

const _wards = [
  { id: "ward_gen_a", name: "General Ward A", wardType: "general", floor: "2nd", chargePerDay: 5000 },
  { id: "ward_gen_b", name: "General Ward B", wardType: "general", floor: "2nd", chargePerDay: 5000 },
  { id: "ward_priv", name: "Private Wing", wardType: "private", floor: "3rd", chargePerDay: 12000 },
  { id: "ward_icu", name: "Intensive Care", wardType: "icu", floor: "1st", chargePerDay: 25000 },
];

const _beds = [];
(function buildBeds() {
  const spec = [
    ["ward_gen_a", "A", 12],
    ["ward_gen_b", "B", 12],
    ["ward_priv", "P", 8],
    ["ward_icu", "ICU", 8],
  ];
  for (const [wardId, prefix, count] of spec) {
    for (let i = 1; i <= count; i++) {
      const bedNumber = `${prefix}-${String(i).padStart(2, "0")}`;
      _beds.push({ id: `bed_${bedNumber.toLowerCase().replace("-", "")}`, wardId, bedNumber, status: "free" });
    }
  }
})();

const _patients = [
  p("pat_0001", "MF-2026-00001", "Hassan Raza", "1988-04-11", "male", "+92 300 1234567", "hassan.raza@example.com", "12-B Gulberg III", "Lahore", "B+", ["Penicillin"], ["Hypertension"], "Sana Raza", "+92 301 7654321", 400),
  p("pat_0002", "MF-2026-00002", "Ayesha Nadeem", "1995-09-02", "female", "+92 321 2233445", "ayesha.n@example.com", "45 Model Town", "Lahore", "O+", [], [], "Nadeem Akhtar", "+92 300 9988776", 360),
  p("pat_0003", "MF-2026-00003", "Muhammad Bilal", "1979-01-25", "male", "+92 333 5566778", "m.bilal@example.com", "House 9, F-8/1", "Islamabad", "A+", ["Sulfa drugs"], ["Type 2 diabetes"], "Rukhsana Bilal", "+92 345 1122334", 320),
  p("pat_0004", "MF-2026-00004", "Fatima Zahra", "2001-06-18", "female", "+92 301 4455667", "fatima.z@example.com", "22 Clifton Block 5", "Karachi", "AB+", ["Latex"], [], "Zahra Begum", "+92 302 6677889", 300),
  p("pat_0005", "MF-2026-00005", "Ahmed Ali", "1965-11-30", "male", "+92 345 7788990", "ahmed.ali@example.com", "7 Cavalry Ground", "Lahore", "B-", [], ["Coronary artery disease", "Hypertension"], "Bushra Ali", "+92 300 2211334", 280),
  p("pat_0006", "MF-2026-00006", "Sara Khan", "1992-03-14", "female", "+92 313 3344556", "sara.khan@example.com", "88 DHA Phase 6", "Karachi", "O-", ["Aspirin"], [], "Imran Khan", "+92 321 8899001", 260),
  p("pat_0007", "MF-2026-00007", "Usman Ghani", "1983-07-07", "male", "+92 300 9090909", "usman.g@example.com", "3 Johar Town", "Lahore", "A-", [], ["Asthma"], "Hafsa Ghani", "+92 301 1212121", 240),
  p("pat_0008", "MF-2026-00008", "Zainab Malik", "1998-12-21", "female", "+92 331 4545454", "zainab.m@example.com", "16 Bahria Town", "Rawalpindi", "B+", [], [], "Adeel Malik", "+92 333 6565656", 220),
  p("pat_0009", "MF-2026-00009", "Ali Hamza", "2018-02-09", "male", "+92 302 7676767", "ali.hamza.guardian@example.com", "5 Wapda Town", "Lahore", "O+", ["Peanuts"], [], "Hamza Sr.", "+92 300 7878787", 200),
  p("pat_0010", "MF-2026-00010", "Maria Josephine", "1990-05-05", "female", "+92 345 9191919", "maria.j@example.com", "10 Askari 11", "Lahore", "A+", [], ["Hypothyroidism"], "John Josephine", "+92 321 9292929", 190),
  p("pat_0011", "MF-2026-00011", "Bilal Aslam", "1975-08-19", "male", "+92 300 3131313", "bilal.aslam@example.com", "27 Garden Town", "Lahore", "AB-", [], ["Type 2 diabetes"], "Nusrat Aslam", "+92 301 4141414", 175),
  p("pat_0012", "MF-2026-00012", "Hina Tariq", "1987-10-12", "female", "+92 333 5252525", "hina.t@example.com", "62 Gulshan-e-Iqbal", "Karachi", "O+", ["Penicillin"], [], "Tariq Mehmood", "+92 345 6363636", 160),
  p("pat_0013", "MF-2026-00013", "Kamran Akmal", "1969-04-03", "male", "+92 321 7474747", "kamran.a@example.com", "8 Satellite Town", "Rawalpindi", "B+", [], ["Hypertension", "Chronic kidney disease"], "Shazia Akmal", "+92 300 8585858", 150),
  p("pat_0014", "MF-2026-00014", "Nida Yasir", "1994-01-29", "female", "+92 302 9696969", "nida.y@example.com", "14 PECHS Block 2", "Karachi", "A+", [], [], "Yasir Nawaz", "+92 301 1717171", 140),
  p("pat_0015", "MF-2026-00015", "Tariq Jameel", "1958-06-25", "male", "+92 345 2828282", "tariq.j@example.com", "1 Shadman", "Lahore", "O-", ["Iodine"], ["COPD"], "Ayesha Jameel", "+92 333 3939393", 130),
  p("pat_0016", "MF-2026-00016", "Rabia Rehman", "2000-11-08", "female", "+92 300 4040404", "rabia.r@example.com", "33 Township", "Lahore", "AB+", [], [], "Rehman Sahib", "+92 321 5151515", 120),
  p("pat_0017", "MF-2026-00017", "David Thompson", "1982-02-16", "male", "+92 331 6262626", "david.t@example.com", "19 Cantt", "Lahore", "A+", [], ["Migraine"], "Emily Thompson", "+92 345 7373737", 110),
  p("pat_0018", "MF-2026-00018", "Sana Mir", "1996-07-22", "female", "+92 302 8484848", "sana.mir@example.com", "50 North Nazimabad", "Karachi", "B-", ["Shellfish"], [], "Mir Hassan", "+92 300 9595959", 95),
  p("pat_0019", "MF-2026-00019", "Junaid Iqbal", "1971-09-14", "male", "+92 321 1616161", "junaid.i@example.com", "6 Iqbal Town", "Faisalabad", "O+", [], ["Type 2 diabetes", "Hyperlipidaemia"], "Farah Iqbal", "+92 333 2727272", 80),
  p("pat_0020", "MF-2026-00020", "Mehwish Hayat", "1989-03-27", "female", "+92 345 3838383", "mehwish.h@example.com", "21 Gulberg II", "Lahore", "A-", [], [], "Hayat Khan", "+92 300 4949494", 70),
  p("pat_0021", "MF-2026-00021", "Omar Sheikh", "2015-12-01", "male", "+92 301 5060708", "omar.guardian@example.com", "11 Valencia", "Lahore", "B+", [], ["Eczema"], "Sheikh Adnan", "+92 321 6070809", 55),
  p("pat_0022", "MF-2026-00022", "Aiman Khan", "1993-05-19", "female", "+92 333 7080910", "aiman.k@example.com", "40 Askari 5", "Rawalpindi", "O+", [], [], "Khan Bahadur", "+92 345 8091011", 40),
  p("pat_0023", "MF-2026-00023", "Wei Chen", "1985-08-08", "male", "+92 302 9101112", "wei.chen@example.com", "3 Formanite", "Lahore", "AB+", ["Penicillin"], [], "Li Chen", "+92 300 1213141", 28),
  p("pat_0024", "MF-2026-00024", "Farhan Saeed", "1990-10-10", "male", "+92 321 3141516", "farhan.s@example.com", "72 Model Town", "Lahore", "A+", [], [], "Urwa Saeed", "+92 333 4151617", 16),
  p("pat_0025", "MF-2026-00025", "Sadia Imam", "1978-04-04", "female", "+92 345 5161718", "sadia.i@example.com", "9 Gulistan-e-Johar", "Karachi", "B+", ["Codeine"], ["Hypothyroidism"], "Imam Din", "+92 300 6171819", 9),
];

function p(id, mrn, fullName, dob, gender, phone, email, address, city, bloodGroup, allergies, chronicConditions, ecName, ecPhone, createdDaysAgo) {
  return {
    id, mrn, fullName, dateOfBirth: dob, gender, phone, email, address, city,
    bloodGroup, allergies, chronicConditions,
    emergencyContactName: ecName, emergencyContactPhone: ecPhone,
    createdAt: iso(at(addDays(TODAY, -createdDaysAgo), 10, randInt(0, 59))),
  };
}

/* ============================================================
   Clinical content pools (for believable consultations & timelines)
   ============================================================ */
const REASONS = {
  CARD: ["Chest tightness on exertion", "Palpitations", "Follow-up: hypertension", "Breathlessness on stairs", "Routine cardiac review"],
  ORTH: ["Knee pain after a fall", "Chronic lower back pain", "Shoulder stiffness", "Fracture follow-up", "Ankle sprain"],
  PEDS: ["Fever and cough", "Routine vaccination", "Poor weight gain", "Ear pain", "Rash and itching"],
  DERM: ["Persistent acne", "Eczema flare-up", "Hair fall", "Mole review", "Fungal skin infection"],
  GYNE: ["Antenatal check", "Irregular cycles", "Pelvic pain", "Postnatal review", "Contraception counselling"],
  GENM: ["Fever for 3 days", "Uncontrolled sugars", "Fatigue and weakness", "Seasonal flu", "General check-up"],
};
const DIAGNOSES = {
  CARD: ["Stable angina", "Essential hypertension", "Benign palpitations", "Hyperlipidaemia"],
  ORTH: ["Mechanical low back pain", "Grade II ankle sprain", "Osteoarthritis of the knee", "Adhesive capsulitis"],
  PEDS: ["Viral upper respiratory infection", "Acute otitis media", "Atopic dermatitis", "Immunisation — on schedule"],
  DERM: ["Acne vulgaris (moderate)", "Atopic eczema", "Tinea corporis", "Androgenetic alopecia"],
  GYNE: ["Normal antenatal progress", "Polycystic ovary syndrome", "Primary dysmenorrhoea", "Uncomplicated postnatal recovery"],
  GENM: ["Viral fever", "Type 2 diabetes mellitus", "Iron-deficiency anaemia", "Acute pharyngitis"],
};
const RX = {
  CARD: [rx("Aspirin", "75mg", "Once daily", "30 days"), rx("Atorvastatin", "20mg", "At night", "30 days"), rx("Bisoprolol", "5mg", "Once daily", "30 days"), rx("Amlodipine", "5mg", "Once daily", "30 days")],
  ORTH: [rx("Naproxen", "250mg", "Twice daily", "7 days"), rx("Paracetamol", "1g", "Three times daily", "5 days"), rx("Calcium + D3", "1 tab", "Once daily", "30 days")],
  PEDS: [rx("Paracetamol syrup", "10ml", "Three times daily", "3 days"), rx("Amoxicillin syrup", "5ml", "Twice daily", "5 days"), rx("ORS", "As needed", "After loose stools", "3 days")],
  DERM: [rx("Benzoyl peroxide 2.5%", "Topical", "Once at night", "30 days"), rx("Cetirizine", "10mg", "Once daily", "14 days"), rx("Clotrimazole cream", "Topical", "Twice daily", "14 days")],
  GYNE: [rx("Folic acid", "5mg", "Once daily", "30 days"), rx("Ferrous sulphate", "65mg", "Once daily", "30 days"), rx("Metformin", "500mg", "Twice daily", "30 days")],
  GENM: [rx("Paracetamol", "1g", "Three times daily", "5 days"), rx("Metformin", "500mg", "Twice daily", "30 days"), rx("Azithromycin", "500mg", "Once daily", "3 days")],
};
const NOTES = ["Advised rest and hydration. Return if symptoms worsen.", "Counselled on diet and lifestyle. Follow-up as planned.", "Investigations reviewed, reassured. Continue current plan.", "Symptoms improving. Step-down medication next visit."];
function rx(drug, dose, frequency, duration) { return { drug, dose, frequency, duration }; }

/* ============================================================
   Build
   ============================================================ */
export function buildSeed() {
  rnd = mulberry32(20260714); // reset PRNG so every reset is identical

  // Fresh clones of the static reference data every call — buildSeed must be
  // idempotent and its output must be safe for the store to mutate.
  const departments = structuredClone(_departments);
  const doctors = structuredClone(_doctors);
  const wards = structuredClone(_wards);
  const beds = structuredClone(_beds);
  const patients = structuredClone(_patients);

  const appointments = [];
  const appointmentEvents = [];
  const consultations = [];
  const admissions = [];
  const counters = { apt: 0, evt: 0, con: 0, adm: 0 };
  const id = (k) => `${k}_${String((counters[k] += 1)).padStart(4, "0")}`;

  const bedById = Object.fromEntries(beds.map((b) => [b.id, b]));
  const freeBeds = (wardId) => beds.filter((b) => b.status === "free" && (!wardId || b.wardId === wardId));

  function ev(appointmentId, from, to, actorRole, actorName, note, whenDate) {
    appointmentEvents.push({ id: id("evt"), appointmentId, from, to, actorRole, actorName, note, at: iso(whenDate) });
  }

  // Core appointment factory: writes the appointment, its event trail, and any
  // consultation / admission implied by the final status.
  function addAppointment({ patientId, doctor, when, status, bookedBy = "receptionist", wardId = null, dischargeAfterDays = null }) {
    const dep = departments.find((x) => x.id === doctor.departmentId);
    const aptId = id("apt");
    const duration = doctor.slotMinutes;
    const patient = patients.find((x) => x.id === patientId);

    const reached = (s) => ["scheduled", "checked_in", "in_consultation", "completed", "admitted", "discharged"].indexOf(status) >= ["scheduled", "checked_in", "in_consultation", "completed", "admitted", "discharged"].indexOf(s);

    const bookedAt = addDays(when, -randInt(1, 18));
    const checkedInAt = ["checked_in", "in_consultation", "completed", "admitted", "discharged"].includes(status) ? addMin(when, -randInt(0, 8)) : null;
    const startedAt = ["in_consultation", "completed", "admitted", "discharged"].includes(status) ? addMin(when, randInt(4, 22)) : null;
    const endAt = ["completed", "admitted", "discharged"].includes(status) ? addMin(startedAt, duration + randInt(0, 12)) : null;

    const appt = {
      id: aptId, patientId, doctorId: doctor.id, departmentId: doctor.departmentId,
      scheduledAt: iso(when), durationMinutes: duration,
      tokenNumber: null, // assigned after all appts exist
      status,
      reason: pick(REASONS[dep.code]),
      bookedBy,
      checkedInAt: checkedInAt ? iso(checkedInAt) : null,
      startedAt: startedAt ? iso(startedAt) : null,
      completedAt: status === "completed" ? iso(endAt) : null,
      createdAt: iso(bookedAt),
    };
    appointments.push(appt);

    // ---- event trail ----
    ev(aptId, null, "scheduled", bookedBy, bookedBy === "patient" ? patient.fullName : "Front desk", `Booked for ${dep.name}`, bookedAt);
    if (status === "cancelled") {
      ev(aptId, "scheduled", "cancelled", "receptionist", "Front desk", "Cancelled by patient", addDays(bookedAt, randInt(1, 3)));
    } else if (status === "no_show") {
      ev(aptId, "scheduled", "no_show", "system", "System", "Did not arrive", addMin(when, 20));
    } else {
      if (reached("checked_in")) ev(aptId, "scheduled", "checked_in", "receptionist", "Front desk", "Arrived, marked checked in", checkedInAt);
      if (reached("in_consultation")) ev(aptId, "checked_in", "in_consultation", "doctor", doctor.fullName, `Called to room ${doctor.roomNumber}`, startedAt);
      if (status === "completed") ev(aptId, "in_consultation", "completed", "doctor", doctor.fullName, "Consultation completed", endAt);
    }

    // ---- consultation ----
    if (["completed", "admitted", "discharged"].includes(status)) {
      const isChild = new Date(patient.dateOfBirth).getFullYear() > 2010;
      consultations.push({
        id: id("con"), appointmentId: aptId, doctorId: doctor.id,
        vitals: {
          bp: `${randInt(108, 148)}/${randInt(68, 96)}`,
          pulse: randInt(64, 98), tempC: +(36.4 + rnd() * 1.8).toFixed(1),
          spo2: randInt(96, 99), weightKg: isChild ? randInt(12, 40) : randInt(52, 96),
        },
        symptoms: appt.reason,
        diagnosis: pick(DIAGNOSES[dep.code]),
        prescriptions: sample(RX[dep.code], randInt(1, 3)),
        notes: pick(NOTES),
        followUpDate: rnd() > 0.4 ? ymd(addDays(when, randInt(10, 30))) : null,
        createdAt: iso(endAt || startedAt || when),
      });
    }

    // ---- admission ----
    if (["admitted", "discharged"].includes(status)) {
      const discharged = status === "discharged";
      let bed;
      if (discharged) {
        bed = pick(beds.filter((b) => b.wardId === (wardId || "ward_gen_a"))); // historical, bed already freed
      } else {
        const pool = freeBeds(wardId);
        bed = pool.length ? pool[Math.floor(rnd() * pool.length)] : freeBeds()[0];
        if (bed) bed.status = "occupied";
      }
      const admittedAt = endAt || addMin(when, duration + 10);
      const dischargedAt = discharged ? addDays(admittedAt, dischargeAfterDays || randInt(1, 6)) : null;
      const admId = id("adm");
      admissions.push({
        id: admId, appointmentId: aptId, patientId, wardId: bed ? bed.wardId : wardId,
        bedId: bed ? bed.id : null, admittingDoctorId: doctor.id,
        admittedAt: iso(admittedAt), dischargedAt: dischargedAt ? iso(dischargedAt) : null,
        admissionNotes: pick(["For observation, 48 hours", "IV antibiotics and monitoring", "Post-procedure recovery", "Pain control and physiotherapy"]),
        dischargeSummary: discharged ? `Recovered well. ${pick(NOTES)} Discharged in stable condition.` : null,
      });
      ev(aptId, "in_consultation", "admitted", "doctor", doctor.fullName, `Admitted to ${wards.find((w) => w.id === (bed ? bed.wardId : wardId)).name}${bed ? `, bed ${bed.bedNumber}` : ""}`, admittedAt);
      if (discharged) ev(aptId, "admitted", "discharged", "ward_manager", "Ward desk", `Discharged, bed ${bed ? bed.bedNumber : ""} freed`, dischargedAt);
    }

    return appt;
  }

  const D = (id) => doctors.find((x) => x.id === id);

  /* ---- 1. Demo patient (pat_0001): a rich, complete history for the timeline ---- */
  addAppointment({ patientId: "pat_0001", doctor: D("doc_01"), when: at(addDays(TODAY, -34), 9, 40), status: "discharged", dischargeAfterDays: 3, wardId: "ward_priv" });
  addAppointment({ patientId: "pat_0001", doctor: D("doc_07"), when: at(addDays(TODAY, -12), 11, 30), status: "completed" });
  addAppointment({ patientId: "pat_0001", doctor: D("doc_01"), when: at(addDays(TODAY, 3), 9, 20), status: "scheduled", bookedBy: "patient" });

  /* ---- 2. Today, demo doctor (doc_01): a live mid-morning queue ---- */
  const doc01Today = [
    ["pat_0002", 9, 0, "completed"],
    ["pat_0011", 9, 20, "completed"],
    ["pat_0005", 9, 40, "completed"],
    ["pat_0013", 10, 0, "no_show"],
    ["pat_0019", 10, 20, "completed"],
    ["pat_0006", 10, 40, "checked_in"],
    ["pat_0003", 11, 0, "in_consultation"],
    ["pat_0020", 11, 20, "checked_in"],
    ["pat_0010", 11, 40, "scheduled"],
    ["pat_0025", 12, 0, "scheduled"],
  ];
  for (const [pid, h, m, st] of doc01Today) addAppointment({ patientId: pid, doctor: D("doc_01"), when: at(TODAY, h, m), status: st });

  /* ---- 3. Today, other doctors: lighter but present (rich reception list + KPIs) ---- */
  const othersToday = [
    ["pat_0009", "doc_05", 9, 15, "completed"], ["pat_0021", "doc_05", 9, 45, "checked_in"], ["pat_0004", "doc_05", 10, 15, "scheduled"],
    ["pat_0014", "doc_11", 9, 24, "completed"], ["pat_0008", "doc_11", 9, 48, "completed"], ["pat_0022", "doc_11", 10, 24, "checked_in"], ["pat_0016", "doc_11", 11, 0, "scheduled"],
    ["pat_0012", "doc_09", 9, 40, "completed"], ["pat_0018", "doc_09", 10, 20, "in_consultation"], ["pat_0002", "doc_09", 11, 20, "scheduled"],
    ["pat_0007", "doc_07", 11, 15, "checked_in"], ["pat_0024", "doc_07", 11, 45, "scheduled"],
  ];
  for (const [pid, did, h, m, st] of othersToday) addAppointment({ patientId: pid, doctor: D(did), when: at(TODAY, h, m), status: st });

  /* ---- 4. Current inpatients: occupy beds across wards ---- */
  const inpatients = [
    ["pat_0005", "doc_01", "ward_icu", 2], ["pat_0015", "doc_11", "ward_icu", 4], ["pat_0013", "doc_11", "ward_icu", 5], ["pat_0019", "doc_02", "ward_icu", 1], ["pat_0003", "doc_01", "ward_icu", 3],
    ["pat_0009", "doc_05", "ward_priv", 3], ["pat_0025", "doc_09", "ward_priv", 2], ["pat_0017", "doc_11", "ward_priv", 5], ["pat_0011", "doc_02", "ward_priv", 1],
    ["pat_0006", "doc_03", "ward_gen_a", 2], ["pat_0008", "doc_09", "ward_gen_a", 3], ["pat_0004", "doc_05", "ward_gen_a", 5], ["pat_0021", "doc_05", "ward_gen_a", 1],
    ["pat_0012", "doc_11", "ward_gen_b", 4], ["pat_0018", "doc_09", "ward_gen_b", 2], ["pat_0024", "doc_03", "ward_gen_b", 6],
  ];
  for (const [pid, did, wid, daysAgo] of inpatients) {
    addAppointment({ patientId: pid, doctor: D(did), when: at(addDays(TODAY, -daysAgo), randInt(9, 15), randInt(0, 3) * 15), status: "admitted", wardId: wid });
  }

  /* ---- 5. Past discharged episodes (admissions history) ---- */
  for (let i = 0; i < 5; i++) {
    addAppointment({ patientId: pick(patients).id, doctor: pick(doctors), when: at(addDays(TODAY, -randInt(12, 28)), randInt(9, 14), randInt(0, 3) * 15), status: "discharged", wardId: pick(wards).id });
  }

  /* ---- 6. Past outpatient visits (mostly completed, some cancelled / no_show) ---- */
  for (let day = 1; day <= 30; day++) {
    const count = randInt(0, 2);
    for (let k = 0; k < count; k++) {
      const doctor = pick(doctors);
      const roll = rnd();
      const status = roll < 0.78 ? "completed" : roll < 0.9 ? "cancelled" : "no_show";
      addAppointment({ patientId: pick(patients).id, doctor, when: at(addDays(TODAY, -day), randInt(9, 16), randInt(0, 3) * 15), status });
    }
  }

  /* ---- 7. Future scheduled appointments ---- */
  for (let day = 1; day <= 14; day++) {
    const count = randInt(0, 2);
    for (let k = 0; k < count; k++) {
      const doctor = pick(doctors);
      addAppointment({ patientId: pick(patients).id, doctor, when: at(addDays(TODAY, day), randInt(9, 16), randInt(0, 3) * 15), status: "scheduled", bookedBy: rnd() > 0.5 ? "patient" : "receptionist" });
    }
  }

  /* ---- 7b. Pre-book a scatter on upcoming days for the bookable doctors,
          so the SlotPicker always shows a realistic booked/open mix. ---- */
  for (const docId of ["doc_01", "doc_05", "doc_07", "doc_11"]) {
    const doc = D(docId);
    let added = 0;
    for (let i = 1; i < 30 && added < 8; i++) {
      const day = addDays(TODAY, i);
      const blocks = doc.availability.filter((a) => a.dayOfWeek === day.getDay());
      for (const b of blocks) {
        const [sh, sm] = b.start.split(":").map(Number);
        const [eh, em] = b.end.split(":").map(Number);
        let t = at(day, sh, sm);
        const end = at(day, eh, em);
        let k = 0;
        while (t < end && added < 8) {
          if (k % 3 === 1) {
            addAppointment({ patientId: pick(patients).id, doctor: doc, when: new Date(t), status: "scheduled", bookedBy: rnd() > 0.5 ? "patient" : "receptionist" });
            added++;
          }
          t = addMin(t, doc.slotMinutes);
          k++;
        }
      }
    }
  }

  /* ---- Assign token numbers: per doctor, per day, ordered by time ---- */
  const groups = {};
  for (const a of appointments) {
    const key = `${a.doctorId}|${dayKey(a.scheduledAt)}`;
    (groups[key] ||= []).push(a);
  }
  for (const key of Object.keys(groups)) {
    groups[key].sort((x, y) => new Date(x.scheduledAt) - new Date(y.scheduledAt)).forEach((a, i) => (a.tokenNumber = i + 1));
  }

  /* ---- A few beds in service states (realism) ---- */
  const freeNow = beds.filter((b) => b.status === "free");
  sample(freeNow, 2).forEach((b) => (b.status = "cleaning"));
  sample(freeNow.filter((b) => b.status === "free"), 1).forEach((b) => (b.status = "maintenance"));

  return {
    meta: { seedVersion: SEED_VERSION, generatedAt: iso(NOW), demoPatientId: "pat_0001", demoDoctorId: "doc_01" },
    departments,
    doctors,
    wards,
    beds,
    patients,
    appointments,
    appointmentEvents,
    consultations,
    admissions,
  };
}
