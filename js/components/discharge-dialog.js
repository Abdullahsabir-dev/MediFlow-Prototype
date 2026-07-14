// discharge-dialog.js — the confirm-and-summarise step shared by the bed board
// and the admissions list. Opens a modal; calls onConfirm(summary, close) when
// the ward manager confirms. The caller performs the discharge + any animation.
import { el, modal, fmtDate } from "../ui.js";

export function openDischargeDialog(adm, onConfirm) {
  const summary = el("textarea", { class: "textarea", rows: 3, placeholder: "Condition on discharge, follow-up advice…" });

  const line = (k, v) => el("div", { class: "min-w-0" }, el("div", { class: "text-2xs uppercase tracking-wider text-muted" }, k), el("div", { class: "text-sm text-ink mt-0.5 truncate tabular-nums" }, v || "—"));

  modal({
    title: "Discharge patient",
    size: "max-w-md",
    body: el(
      "div",
      { class: "space-y-4" },
      el(
        "div",
        { class: "rounded-lg bg-canvas border border-hairline p-4" },
        el("div", { class: "font-medium text-ink" }, adm.patient ? adm.patient.fullName : "—"),
        el("div", { class: "text-2xs text-muted tabular-nums mt-0.5" }, `${adm.patient ? adm.patient.mrn + " · " : ""}${adm.ward ? adm.ward.name : ""}${adm.bed ? " · Bed " + adm.bed.bedNumber : ""}`),
        el("div", { class: "grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-hairline" }, line("Admitted", fmtDate(adm.admittedAt)), line("Days in", `${adm.daysIn} ${adm.daysIn === 1 ? "day" : "days"}`))
      ),
      el("div", null, el("label", { class: "label" }, "Discharge summary"), summary)
    ),
    actions: (close) =>
      el(
        "div",
        { class: "flex gap-2" },
        el("button", { type: "button", class: "btn btn-ghost", onClick: close }, "Cancel"),
        el("button", { type: "button", class: "btn btn-primary", onClick: () => onConfirm(summary.value, close) }, "Discharge patient")
      ),
  });
}
