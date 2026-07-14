// Ward → Admissions. Every current inpatient in one dense table: patient, ward,
// bed, admitting doctor, admitted date and days in. Discharge frees the bed and
// animates the row away. Skeletons on first paint; a plain empty state.
import { el, skeleton, toast, fmtDate } from "../../ui.js";
import { openDischargeDialog } from "../../components/discharge-dialog.js";
import * as wards from "../../services/wards.js";

function emptyState() {
  return el("div", { class: "card p-12 text-center" }, el("p", { class: "text-sm text-muted" }, "No patients are currently admitted."), el("p", { class: "text-2xs text-muted mt-1" }, "Admissions appear here when a doctor admits from a consultation."));
}

function listSkeleton() {
  return el("div", { class: "card p-5 space-y-3" }, Array.from({ length: 6 }, () => skeleton("h-9 w-full")));
}

export function admissionsView() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const content = el("div", null, listSkeleton());
  const count = el("span", { class: "text-sm text-muted tabular-nums" });

  function refreshCount() {
    const n = content.querySelectorAll("[data-adm]").length;
    count.textContent = `${n} admitted`;
    if (n === 0) content.replaceChildren(emptyState());
  }

  function row(adm) {
    const btn = el("button", { class: "btn btn-secondary btn-sm", onClick: onDischarge }, "Discharge");
    const tr = el(
      "tr",
      { dataset: { adm: adm.id }, class: "transition-all duration-300" },
      el("td", null, el("div", { class: "font-medium text-ink" }, adm.patient ? adm.patient.fullName : "—"), el("div", { class: "text-2xs text-muted tabular-nums" }, adm.patient ? adm.patient.mrn : "")),
      el("td", { class: "text-muted" }, adm.ward ? adm.ward.name : "—"),
      el("td", null, el("span", { class: "badge border-transparent bg-status-admitted-soft text-status-admitted-text" }, el("span", { class: "w-1.5 h-1.5 rounded-full bg-status-admitted" }), adm.bed ? adm.bed.bedNumber : "—")),
      el("td", { class: "text-muted" }, adm.doctor ? adm.doctor.fullName : "—"),
      el("td", { class: "text-muted tabular-nums" }, fmtDate(adm.admittedAt)),
      el("td", { class: "tabular-nums font-medium" }, `${adm.daysIn}d`),
      el("td", { class: "text-right" }, btn)
    );

    function onDischarge() {
      openDischargeDialog(adm, (summary, close) => {
        wards.discharge({ admissionId: adm.id, summary });
        close();
        toast(`${adm.patient ? adm.patient.fullName : "Patient"} discharged — bed ${adm.bed ? adm.bed.bedNumber : ""} freed`, { type: "success" });
        tr.style.opacity = "0";
        tr.style.transform = "translateX(16px)";
        setTimeout(() => {
          tr.remove();
          refreshCount();
        }, 300);
      });
    }
    return tr;
  }

  function build() {
    const rows = wards.currentAdmissions();
    if (!rows.length) {
      content.replaceChildren(emptyState());
      count.textContent = "0 admitted";
      return;
    }
    const table = el(
      "table",
      { class: "table" },
      el("thead", null, el("tr", null, ["Patient", "Ward", "Bed", "Admitting doctor", "Admitted", "Days", ""].map((h) => el("th", { class: h === "" ? "text-right" : "" }, h)))),
      el("tbody", null, rows.map(row))
    );
    content.replaceChildren(el("div", { class: "card p-2 sm:p-3 overflow-x-auto" }, table));
    refreshCount();
  }

  if (reduce) build();
  else setTimeout(build, 320);

  return el(
    "section",
    { class: "max-w-5xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-5" },
      el("div", null, el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Admissions"), el("p", { class: "text-sm text-muted mt-1" }, "Everyone currently admitted across the wards.")),
      count
    ),
    content
  );
}
