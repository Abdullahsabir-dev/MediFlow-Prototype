// Reception → Check-in. Today's not-yet-arrived appointments; checking one in
// marks it checked_in (joining the doctor's queue) and animates the row away.
import { el, icon, fmtTime, toast } from "../../ui.js";
import * as appointments from "../../services/appointments.js";

function emptyState() {
  return el(
    "div",
    { class: "card p-12 text-center" },
    el("p", { class: "text-sm text-muted" }, "Everyone scheduled for today has arrived."),
    el("p", { class: "text-2xs text-muted mt-1" }, "Checked-in patients appear in their doctor's queue.")
  );
}

export function checkInView() {
  const list = el("div", { class: "space-y-2.5" });
  const count = el("span", { class: "text-sm text-muted tabular-nums" });

  function refreshCount() {
    const n = list.querySelectorAll("[data-row]").length;
    count.textContent = `${n} awaiting check-in`;
    if (n === 0) list.replaceChildren(emptyState());
  }

  function row(a) {
    const btn = el(
      "button",
      { class: "btn btn-primary btn-sm shrink-0", onClick: onCheckIn },
      icon("clipboard-check", { size: 16 }),
      "Check in"
    );
    const node = el(
      "div",
      { dataset: { row: a.id }, class: "card p-4 flex items-center gap-4 transition-all duration-300" },
      el("div", { class: "w-11 shrink-0 text-center" }, el("div", { class: "text-2xs text-muted uppercase" }, "Token"), el("div", { class: "text-lg font-display font-bold tabular-nums leading-none" }, String(a.tokenNumber))),
      el(
        "div",
        { class: "min-w-0 flex-1" },
        el("div", { class: "font-medium text-ink truncate" }, a.patient ? a.patient.fullName : "—"),
        el("div", { class: "text-sm text-muted truncate" }, `${a.doctor ? a.doctor.fullName : ""} · ${a.department ? a.department.name : ""}`),
        el("div", { class: "text-2xs text-muted tabular-nums mt-0.5" }, `${fmtTime(a.scheduledAt)}${a.patient ? " · " + a.patient.mrn : ""}`)
      ),
      btn
    );

    function onCheckIn() {
      appointments.checkIn(a.id);
      toast(`${a.patient ? a.patient.fullName : "Patient"} checked in`, { type: "success" });
      node.style.opacity = "0";
      node.style.transform = "translateX(16px)";
      setTimeout(() => {
        node.remove();
        refreshCount();
      }, 300);
    }

    return node;
  }

  const rows = appointments.scheduledToday();
  list.replaceChildren(rows.length ? el("div", { class: "space-y-2.5" }, rows.map(row)) : emptyState());

  // count reflects the actual rows in the DOM
  setTimeout(refreshCount, 0);

  return el(
    "section",
    { class: "max-w-3xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-5" },
      el("div", null, el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Check-in"), el("p", { class: "text-sm text-muted mt-1" }, "Mark patients as arrived. They join their doctor's queue.")),
      count
    ),
    list
  );
}
