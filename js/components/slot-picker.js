// slot-picker.js — pick a day, then a time. Real slots from availability minus
// booked minus past; booked slots are struck through and unclickable; selecting
// one animates. Calls onSelect(iso|null) as the choice changes.
import { el, fmtDate, fmtTime } from "../ui.js";
import * as booking from "../services/booking.js";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function slotPicker(doctor, { onSelect = () => {} } = {}) {
  const days = booking.availableDays(doctor, 12);
  let selDay = days[0] || null;
  let selIso = null;

  const dayBar = el("div", { class: "flex gap-2 overflow-x-auto pb-1" });
  const grid = el("div", { class: "grid grid-cols-4 sm:grid-cols-6 gap-2 mt-4" });
  const hint = el("p", { class: "text-2xs text-muted mt-3" });

  function renderDays() {
    dayBar.replaceChildren(
      ...days.map((day) => {
        const active = selDay && day.getTime() === selDay.getTime();
        return el(
          "button",
          {
            type: "button",
            class:
              "shrink-0 w-16 py-2 rounded-lg border text-center transition-colors " +
              (active ? "border-primary bg-primary text-primary-fg" : "border-hairline hover:border-primary/40"),
            onClick: () => {
              selDay = day;
              selIso = null;
              onSelect(null);
              renderDays();
              renderSlots();
            },
          },
          el("div", { class: "text-2xs " + (active ? "text-primary-fg/80" : "text-muted") }, WD[day.getDay()]),
          el("div", { class: "text-sm font-semibold tabular-nums" }, String(day.getDate())),
          el("div", { class: "text-2xs " + (active ? "text-primary-fg/80" : "text-muted") }, MON[day.getMonth()])
        );
      })
    );
  }

  function renderSlots() {
    if (!selDay) {
      grid.replaceChildren(el("p", { class: "col-span-full text-sm text-muted py-6" }, "No open days in the next few weeks."));
      hint.textContent = "";
      return;
    }
    const slots = booking.slotsFor(doctor, selDay);
    grid.replaceChildren(
      ...slots.map((s) => {
        const disabled = s.booked || s.past;
        const btn = el(
          "button",
          {
            type: "button",
            disabled: disabled || null,
            class: "slot" + (s.booked ? " slot-booked" : "") + (selIso === s.iso ? " is-selected" : ""),
            title: s.booked ? "Already booked" : s.past ? "Time has passed" : null,
            onClick: () => {
              selIso = s.iso;
              onSelect(s.iso);
              renderSlots();
            },
          },
          fmtTime(s.time)
        );
        return btn;
      })
    );
    const free = slots.filter((s) => !s.booked && !s.past).length;
    hint.textContent = `${free} slot${free === 1 ? "" : "s"} open on ${fmtDate(selDay)} · booked times are struck through`;
  }

  renderDays();
  renderSlots();
  return el("div", null, dayBar, grid, hint);
}
