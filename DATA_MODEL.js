// DATA_MODEL.js — the shape of the localStorage database.
// This file is documentation, not runtime code. js/seed.js produces data in this shape.
// Claude Code: do not add a collection or a field without asking.

export const SHAPE = {
  meta: { seedVersion: 1, generatedAt: '2026-07-14T08:00:00+05:00' },

  departments: [
    { id: 'dep_card', name: 'Cardiology', code: 'CARD', icon: 'heart',
      description: 'Heart and vascular care' },
  ],

  doctors: [
    { id: 'doc_01', departmentId: 'dep_card', fullName: 'Dr. Ayesha Siddiqui',
      specialisation: 'Interventional Cardiologist', qualification: 'MBBS, FCPS (Cardiology)',
      roomNumber: 'C-204', consultationFee: 3500, experienceYears: 12,
      avatarUrl: null, slotMinutes: 20, isActive: true,
      // weekly recurring availability; 0 = Sunday
      availability: [
        { dayOfWeek: 1, start: '09:00', end: '13:00' },
        { dayOfWeek: 3, start: '14:00', end: '18:00' },
      ],
    },
  ],

  wards: [
    { id: 'ward_gen_a', name: 'General Ward A', wardType: 'general',
      floor: '2nd', chargePerDay: 5000 },
  ],

  beds: [
    // status: 'free' | 'occupied' | 'cleaning' | 'maintenance'
    { id: 'bed_a01', wardId: 'ward_gen_a', bedNumber: 'A-01', status: 'free' },
  ],

  patients: [
    { id: 'pat_0001', mrn: 'MF-2026-00001', fullName: 'Hassan Raza',
      dateOfBirth: '1988-04-11', gender: 'male', phone: '+92 300 1234567',
      email: 'hassan@example.com', address: '12-B Gulberg III', city: 'Lahore',
      bloodGroup: 'B+', allergies: ['Penicillin'], chronicConditions: ['Hypertension'],
      emergencyContactName: 'Sana Raza', emergencyContactPhone: '+92 301 7654321',
      createdAt: '2026-06-02T10:14:00+05:00' },
  ],

  appointments: [
    // status: scheduled | checked_in | in_consultation | completed
    //       | admitted | discharged | cancelled | no_show
    { id: 'apt_0001', patientId: 'pat_0001', doctorId: 'doc_01', departmentId: 'dep_card',
      scheduledAt: '2026-07-14T09:20:00+05:00', durationMinutes: 20,
      tokenNumber: 3,              // per doctor, per day
      status: 'scheduled',
      reason: 'Chest tightness on exertion',
      bookedBy: 'receptionist',    // patient | receptionist
      checkedInAt: null, startedAt: null, completedAt: null,
      createdAt: '2026-07-10T16:02:00+05:00' },
  ],

  // The audit rail. Powers the journey timeline. Append-only — never edit a row.
  appointmentEvents: [
    { id: 'evt_0001', appointmentId: 'apt_0001',
      from: null, to: 'scheduled',
      actorRole: 'receptionist',   // patient | receptionist | doctor | ward_manager | admin | system
      actorName: 'Front desk',
      note: 'Booked for Cardiology, token 3',
      at: '2026-07-10T16:02:00+05:00' },
  ],

  consultations: [
    { id: 'con_0001', appointmentId: 'apt_0001', doctorId: 'doc_01',
      vitals: { bp: '138/88', pulse: 84, tempC: 36.9, spo2: 97, weightKg: 79 },
      symptoms: 'Chest tightness climbing stairs, 3 weeks',
      diagnosis: 'Stable angina — for stress test',
      prescriptions: [
        { drug: 'Aspirin', dose: '75mg', frequency: 'Once daily', duration: '30 days' },
      ],
      notes: 'ECG unremarkable at rest. Advised low-salt diet.',
      followUpDate: '2026-07-28',
      createdAt: '2026-07-14T09:41:00+05:00' },
  ],

  admissions: [
    { id: 'adm_0001', appointmentId: 'apt_0001', patientId: 'pat_0001',
      wardId: 'ward_gen_a', bedId: 'bed_a01', admittingDoctorId: 'doc_01',
      admittedAt: '2026-07-14T10:05:00+05:00', dischargedAt: null,
      admissionNotes: 'Observation, 48 hours',
      dischargeSummary: null },
  ],
};

// Derived at runtime, never stored:
//   free slots     = doctor.availability expanded into slotMinutes chunks,
//                    minus appointments where doctorId + scheduledAt match
//                    and status not in ('cancelled', 'no_show')
//   token number   = 1 + count of that doctor's appointments that day
//   ward occupancy = beds where status === 'occupied' / total beds in ward
