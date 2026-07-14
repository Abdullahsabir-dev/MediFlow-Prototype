// admit-dialog.js — the doctor's admit step from a consultation. Pick a ward
// (only wards with a free bed are selectable) → only that ward's free beds show →
// select a bed → admit. Writes through the wards service (bed → occupied,
// admission created, appointment in_consultation → admitted).
import { el, modal, toast } from "../ui.js";
import * as wards from "../services/wards.js";

const WARD_TYPE = { general: "General", private: "Private", icu: "ICU" };

export function openAdmitDialog({ appointment, doctor, onAdmitted }) {
  const list = wards.all();
  const firstWithBed = list.find((w) => wards.freeBeds(w.id).length) || list[0];

  let selectedBed = null;
  const notes = el("textarea", { class: "textarea", rows: 2, placeholder: "Reason for admission, care plan…" });
  const bedWrap = el("div", { class: "grid grid-cols-4 sm:grid-cols-6 gap-2" });
  const bedHint = el("p", { class: "text-2xs text-muted mt-2" });
  let confirmBtn;

  const wardSelect = el(
    "select",
    { class: "select", onChange: () => renderBeds(wardSelect.value) },
    list.map((w) => {
      const free = wards.freeBeds(w.id).length;
      return el("option", { value: w.id, disabled: free === 0 }, `${w.name} · ${free} free`);
    })
  );
  wardSelect.value = firstWithBed.id;

  function setConfirmEnabled() {
    if (confirmBtn) confirmBtn.disabled = !selectedBed;
  }

  function renderBeds(wardId) {
    selectedBed = null;
    setConfirmEnabled();
    const free = wards.freeBeds(wardId);
    bedWrap.replaceChildren(
      ...free.map((b) => {
        const chip = el(
          "button",
          {
            type: "button",
            class: "slot",
            onClick: () => {
              selectedBed = b;
              bedWrap.querySelectorAll(".slot").forEach((s) => s.classList.remove("is-selected"));
              chip.classList.add("is-selected");
              if (!matchMedia("(prefers-reduced-motion: reduce)").matches) chip.animate?.([{ transform: "scale(0.92)" }, { transform: "scale(1)" }], { duration: 180, easing: "cubic-bezier(0.22,1,0.36,1)" });
              setConfirmEnabled();
            },
          },
          b.bedNumber.replace(/^ICU-/, "")
        );
        return chip;
      })
    );
    const w = wards.ward(wardId);
    bedHint.textContent = free.length ? `${free.length} free bed${free.length === 1 ? "" : "s"} in ${WARD_TYPE[w.wardType] || w.wardType}` : "No free beds in this ward — pick another.";
  }

  function labeled(label, control) {
    return el("div", null, el("label", { class: "label" }, label), control);
  }

  renderBeds(wardSelect.value);

  modal({
    title: "Admit patient",
    size: "max-w-lg",
    body: el(
      "div",
      { class: "space-y-4" },
      el("div", { class: "rounded-lg bg-canvas border border-hairline p-3 text-sm" }, el("span", { class: "font-medium text-ink" }, appointment.patient ? appointment.patient.fullName : "Patient"), appointment.patient ? el("span", { class: "text-2xs text-muted tabular-nums ml-2" }, appointment.patient.mrn) : null),
      labeled("Ward", wardSelect),
      el("div", null, el("label", { class: "label" }, "Bed"), bedWrap, bedHint),
      labeled("Admission notes", notes)
    ),
    actions: (close) => {
      confirmBtn = el(
        "button",
        {
          type: "button",
          class: "btn btn-primary",
          disabled: true,
          onClick: () => {
            if (!selectedBed) return;
            const admission = wards.admit({ appointmentId: appointment.id, bed: selectedBed, doctor, notes: notes.value });
            close();
            toast(`Patient admitted — bed ${selectedBed.bedNumber}`, { type: "success" });
            if (onAdmitted) onAdmitted(admission);
          },
        },
        "Admit patient"
      );
      return el("div", { class: "flex gap-2" }, el("button", { type: "button", class: "btn btn-ghost", onClick: close }, "Cancel"), confirmBtn);
    },
  });
}
